# Brainstorming for tournament

## Bracket system

To keep it simple lets assume there is only semi-finals and finals (4 players per tournament).

```
  [ p1 ]             finals             [ p3 ]
    vs   ----> [ TBD ] vs [ TBD ] <----   vs   
  [ p2 ]                                [ p4 ]
semi-final                            semi-final
```

- After grabing the 4 players we create the structure above for them
- its basically a tree of brackets
- A **Bracket** should have:
  - *state*:
    - Waiting: Waiting for child brackets to finish
    - Ready:   Players should join (Here is when the [timeout timer](#timeout-timer) starts)
    - Playing: Players already joined and the game is playing (this happens [when both players are ready](#from-ready-to-playing-transition))
    - Finished: the game finished 
  - *depth_level*: which is 2 for quarterfinals / 1 for semi finals / 0 for finals
  - *winner*
  - *player_1* (can be null if still waiting for child bracket)
  - *player_2* (same for this)
  - *game*: (`null` until state becomes ready)
  - *tournament*: the tournament this bracket is part of
  - *parent_bracket*: this is basically for the the tree structure

### Timeout timer

if not both players joined for more than X minutes
the bracket's state should be declared as Finished and depending on :
- if only one player joined `->` it should be declared the winner
- if no player joined `->` a random player is declared as winner

### From `Ready` to `Playing` transition

When both players join their ready bracket,
A game should be created for both players the same way as normal games,
and the bracket switches from Ready to Playing

### On Game over

- Bracket state goes to Finished
- Grab the winner and promote them to parent bracket
  - Except for depth_level == 0 then thats the tournament winner
