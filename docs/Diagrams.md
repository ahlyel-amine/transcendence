```mermaid
erDiagram

    GAME_TYPES {
        Ranked ranked
        Unranked unrandek
        Tournament tournament
    }

    RANK_NAMES {
        FROM_0-TO_10 Unranked
        FROM_10-TO_20 Bronze
        FROM_20-TO_30 Silver
        FROM_30-TO_40 Gold
        FROM_40-TO_50 Platinum
        FROM_50-TO_60 Diamond
        FROM_60-TO_70 Transcendence
    }

  GAME_STATUS {
        brackets round-number
        semi-final semi-final
        final final
  }
  
  FRIENDSHIP_STATUS {
        PENDING PENDING
        ACCEPTED ACCEPTED
        REJECTED REJECTED
}
```
```mermaid


erDiagram

    USER {
        IntegerField id PK
        CharField password
        DateTimeField last_login
        BooleanField is_superuser
        CharField username "db_index"
        CharField first_name
        CharField last_name
        CharField email "db_index"
        BooleanField is_staff
        BooleanField is_active
        DateTimeField date_joined
    }

    PROFILE {
        IntegerField id PK
        OneToOneField user FK "USER"
        OneToOneField rank FK "RANK"
        OneToOneField stats FK "STATS"
        CharField display_name
        DecimalField balance
        ImageField avatar
        IntegerField xp
        IntegerField level
    }



    FRIENDSHIP {
        IntegerField id PK
        DateTimeField created
        ForeignKey creator FK "PROFILE"
        ForeignKey friend FK "PROFILE"
        CharField status "default=PENDING"
        BooleanField blocked_by_creator
        BooleanField blocked_by_friend
    }

    MESSAGE {
        IntegerField id PK
        ForeignKey sender FK "PROFILE"
        ForeignKey receiver FK "PROFILE"
        TextField content
        BooleanField is_read
        DateTimeField timestamp
    }

    TWO_FA_BASE {
        IntegerField id PK
        ForeignKey user FK "USER"
        CharField key
        JSONField backup_tokens
    }

    RANK {
        IntegerField id PK
        DecimalField rank
        CharField rank_name
    }

    GAME {
        IntegerField id PK
        ForeignKey player_1 FK "PROFILE"
        ForeignKey player_2 FK "PROFILE"
        ForeignKey winner FK "PROFILE"
        ForeignKey loser FK "PROFILE"
        DateTimeField start_time
        DateTimeField end_time
        BooleanField is_finished
        BooleanField is_started
        CharField game_type
        ForeignKey tournament FK "(nullable)  TOURNAMENT"
        CharField status "(nullable) Tournament round"
    }

    GAME_STATS {
        IntegerField id PK
        ForeignKey game FK "GAME"
        ForeignKey profile FK "PROFILE"
        IntegerField points_streak
        IntegerField scored_points
        CharField role "attacker/defender"
    }

    STATS {
        IntegerField id PK
        IntegerField wins
        IntegerField losses
        def current_streak()
        def is_win_streak()
        def alltime_streak_wins()
        def alltime_streak_losses()
        def calculate_alltime_streak(streak_type)
    }

    MATCH_HISTORY {
        IntegerField id PK
        ForeignKey profile FK "PROFILE"
        ForeignKey game FK "GAME"
        CharField result "db_index"
        DateTimeField date "db_index"
    }

    TOURNAMENT {
        IntegerField id PK
        CharField name
        ManyToManyField participants "PROFILES"
        BooleanFiled is_finished
        DateTimeField start_date
        DateTimeField end_date
    }

    USER ||--|| PROFILE : "has one"
    PROFILE ||--|| RANK : "has one"
    PROFILE ||--|| STATS : "has one"
    GAME ||--|| PROFILE : "player_1/player_2"
    GAME ||--o{ GAME_STATS : "has many"
    PROFILE ||--o{ MATCH_HISTORY : "has many"
    FRIENDSHIP ||--|{ PROFILE : "friend/creator"
    MESSAGE ||--|{ PROFILE : "sender/receiver"
    USER ||--o| TWO_FA_BASE : "has 0 or one"
    GAME |o--|| TOURNAMENT : "has many"

```