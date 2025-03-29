import json
from asyncio import Queue
from profiles.models import Profile, User
from tournament.models import Bracket, Tournament
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from .models import Game
from channels.db import database_sync_to_async
from django.db.models import Q
import math
from channels.layers import get_channel_layer
from django.contrib.auth.models import AnonymousUser
from datetime import datetime, timedelta
from tournament.consts import timeout_after_seconds
from django.contrib.auth.models import AnonymousUser
from notification.consumers import set_user_state, set_stats, remove_stats

normal_game_queue = Queue()
ranked_game_queue = Queue()
connected_users = []
tournament_queue = []
tournament_size = 4

async def create_game_and_notify(player1_consumer, player2_consumer, game_type):
    p1 = await Profile.objects.aget(user__username=player1_consumer.username)
    p2 = await Profile.objects.aget(user__username=player2_consumer.username)
    game = await Game.objects.acreate(
        player_1=p1,
        player_2=p2,
        game_type=game_type)
    game_id = game.id
    await game.asave()

    # Notify both users
    await player1_consumer.send(json.dumps({"status": "matched", "game_id": game_id, "url": f"/pimpon/game/remote/{game_id}"}))
    await player2_consumer.send(json.dumps({"status": "matched", "game_id": game_id, "url": f"/pimpon/game/remote/{game_id}"}))

async def create_game_and_notify_group(player1_id, player2_id, group_name, game_type):
    game = await Game.objects.acreate(player_1_id=player1_id, player_2_id=player2_id, game_type=game_type)
    game_id = game.id
    await game.asave()

    print("Sending to Both players")

    # Notify both users
    
    await get_channel_layer().group_send(
        group_name,
        {
            "type": "game_matched",
            "game_id": game_id, 
        }
    )
    return game


class MatchmakingConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.connected = False

        user_from = self.scope["user"]

        if isinstance(user_from, AnonymousUser):
            await self.close(4001)
            return
        if not user_from.is_authenticated:
            await self.close()
        self.username = user_from.username
        
        self.game_mode = self.scope["url_route"]["kwargs"]["game_mode"]
        if not self.username or self.game_mode not in ["normal", "ranked", "tournament"]:
            return await self.close()
        
        await self.accept()

        print("connected_ids", connected_users)
        if self.username in connected_users:
            await self.send(json.dumps({"status": "error", "message": "User is already connected"}))
            return await self.close()
        
        self.connected = True

        connected_users.append(self.username)
        await self.matchmake()

    async def disconnect(self, close_code):
        if self.connected:
            # await set_user_state(self.username, "online")

            if self.username in connected_users:
                connected_users.remove(self.username)

            if self.game_mode == "normal":
                await self.remove_from_queue(normal_game_queue)
                # await remove_stats(self.username, 'inQueue')
                # await set_stats(self.username, 'online')
            elif self.game_mode == "ranked":
                await self.remove_from_queue(ranked_game_queue)
                # await remove_stats(self.username, 'inQueue')
                # await set_stats(self.username, 'online')
            elif self.game_mode == "tournament":
                self.remove_from_tournament_queue()
                if hasattr(self, 'room_group_name'):
                    await self.channel_layer.group_send(
                        self.room_group_name,
                        {
                            "type": "tournament_queue_update",
                        }
                    )
            await remove_stats(self.username, 'inQueue')


    async def matchmake(self):
        tournament_exists = await self.check_if_user_already_in_tournament()
        if tournament_exists:
            await self.send_tournament_link({"tournament_id": tournament_exists.id})
            return await self.close()
        
        game_exists = await self.check_if_user_already_in_game()
        if game_exists:
            await self.game_matched({"game_id": game_exists.id})
            return await self.close()
        

        if self.game_mode == "normal":
            await self.handle_normal_game()
        elif self.game_mode == "ranked":
            await self.handle_ranked_game()
        elif self.game_mode == "tournament":
            await self.handle_tournament()
        
        if hasattr(self, 'username'):
            # await set_user_state(self.username, "inQueue")
            await set_stats(self.username, 'inQueue')


    # async def receive(self, text_data):
    #     data = json.loads(text_data)
    #     mode = data.get("mode")
        
    #     if mode == "normal":
    #         self.game_mode = "normal"
    #         await self.handle_normal_game()
    #     elif mode == "tournament":
    #         self.game_mode = "tournament"
    #         await self.handle_tournament()


    async def handle_game(self, queue, game_type):
        print(f"handling {game_type} game")
        if queue.empty():
            # Add user to the queue
            await queue.put(self)
            
            print(f"sending waiting to {self.username}")
            await self.send(json.dumps({"status": "waiting"}))
        else:
            # Match the user with another player
            other_user = await queue.get()

            await create_game_and_notify(self, other_user, game_type)
            await remove_stats(self.username, 'inQueue')
            await remove_stats(other_user.username, 'inQueue')

    async def handle_normal_game(self):
        await self.handle_game(normal_game_queue, "Unranked")
    
    async def handle_ranked_game(self):
        await self.handle_game(ranked_game_queue, "Ranked")

    @database_sync_to_async
    def check_if_user_already_in_tournament(self):
        try:
            tournament = Tournament.objects.get(players__user__username=self.username, is_finished=False)
            return tournament
        except Tournament.DoesNotExist:
            return None

    @database_sync_to_async
    def check_if_user_already_in_game(self):
        game = Game.objects.filter(Q(player_1__user__username=self.username) | Q(player_2__user__username=self.username), is_finished=False)
        if game.exists():
            return game.first()
        return None

    async def handle_tournament(self):
        print("Handling tournament")
        tournament_queue.append(self)

        self.room_name = "tournament_queue"
        self.room_group_name = "tournament_queue"

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "tournament_queue_update",
            }
        )

        if len(tournament_queue) >= tournament_size:
            # Create a tournament bracket
            tournament = await self.create_tournament()

            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "send_tournament_link",
                    "tournament_id": tournament.id,
                }
            )

            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )
    
    async def tournament_queue_update(self, event):
        # if self
        await self.send(json.dumps({"status": "waiting", "players_left": tournament_size - len(tournament_queue)}))

    @database_sync_to_async
    def create_tournament(self):
        players = tournament_queue[:tournament_size]
        del tournament_queue[:tournament_size]

        players_usernames = [player.username for player in players]
        players = Profile.objects.filter(user__username__in=players_usernames)

        tournament = Tournament.objects.create(name="Test")
        tournament.players.set(players)
        tournament.save()

        self.make_brackets(tournament, players)

        return tournament

    async def game_matched(self, event):
        await self.send(json.dumps({
            "status": "matched",
            "game_id": event["game_id"],
            "url": f"/pimpon/game/remote/{event['game_id']}"
        }))
    
    async def send_tournament_link(self, event):
        tournament_id = event["tournament_id"]
        await self.send(json.dumps({"status": "matched", "url": f"/pimpon/game/tournament/{tournament_id}"}))

    def make_brackets(self, tournament: Tournament, players: list[Profile]):
        finals = Bracket.objects.create(tournament=tournament, depth_level=0)
        self.recurse_make_tree(tournament, players, finals, 1)

    def recurse_make_tree(self, tournament: Tournament, players: list[Profile], parent_bracket: Bracket, level: int):
        """
        Recursively create a tree the brackets for the tournament
        """
        if level >= math.log2(tournament_size) - 1:
            take_four = players[:4]
            if len(take_four) != 4:
                print("[UNEXPECTED] take_four is not 4")
                return

            Bracket.objects.create(tournament=tournament, depth_level=level, parent_bracket=parent_bracket, player_1=take_four[0], player_2=take_four[1], state=Bracket.READY, timeout_time=datetime.now() + timedelta(seconds=timeout_after_seconds))
            Bracket.objects.create(tournament=tournament, depth_level=level, parent_bracket=parent_bracket, player_1=take_four[2], player_2=take_four[3], state=Bracket.READY, timeout_time=datetime.now() + timedelta(seconds=timeout_after_seconds))
            return

        left = Bracket.objects.create(tournament=tournament, depth_level=level, parent_bracket=parent_bracket)
        right = Bracket.objects.create(tournament=tournament, depth_level=level, parent_bracket=parent_bracket)

        self.recurse_make_tree(tournament, players, left, level + 1)
        self.recurse_make_tree(tournament, players, right, level + 1)

    async def remove_from_queue(self, queue):
        new_queue = Queue()
        while not queue.empty():
            player = await queue.get()
            if player != self:
                await new_queue.put(player)
        while not new_queue.empty():
            await queue.put(await new_queue.get())

    def remove_from_tournament_queue(self):
        if self in tournament_queue:
            tournament_queue.remove(self)
