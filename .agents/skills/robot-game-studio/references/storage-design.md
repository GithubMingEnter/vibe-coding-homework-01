# Robot storage design

Model the board explicitly: bounds or walls, robot position, item positions, and target positions. Define a move as one grid step; a push succeeds only when the cell beyond the item is free. Disallow pushing multiple items at once and crossing walls or board edges. Count successful moves consistently; state the chosen rule to the player if it differs from the existing game.

Define completion as all required targets occupied, or as specified by the user. Make success visible, define post-win input behavior, and restore all state on restart. If multiple levels are requested, check each level is solvable and reset the correct level. Avoid accidental dead ends where practical, or offer a clear restart/undo if the design allows them.

Use one action map for keyboard and accessible on-screen buttons. Only intercept page keys when the game is active or focused, so normal navigation and scrolling remain usable. Show objectives, current progress and steps without obscuring the board. Use visual distinctions beyond color when feasible.

In the current V1, three items start on an open 7×7 board; a blocked move does not increment steps, winning locks movement, and reset restores the initial board. Treat these as observed project choices, not mandatory rules for unrelated games.
