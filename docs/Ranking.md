# Dynamic Scoring System Based on Elo Ratings

## Introduction
This document outlines a dynamic scoring system designed to adjust player ratings based on match outcomes and score differences. This system operates within the framework of the Elo rating system, allowing for nuanced adjustments based on actual game performance rather than merely categorizing outcomes as wins or losses.

## Objective
The objective of this dynamic scoring system is to accurately reflect player performance in competitive settings, taking into account not only whether a player wins or loses but also the margin by which they do so. This approach enhances the fairness and accuracy of player ratings.

## Methodology

### 1. Rating Definitions
- **Player A**: The player whose rating is being calculated.
- **Player B**: The opponent whose rating is also being evaluated.
- **Elo Ratings**: Each player is assigned an initial rating that reflects their skill level, which will be adjusted based on game outcomes.

### 2. Expected Score Calculation
The expected score for each player is calculated using the following:

- **Expected Score for Player A**: 
  \[
  E_A = \frac{1}{1 + 10^{\frac{(R_B - R_A)}{400}}}
  \]
  
- **Expected Score for Player B**:
  \[
  E_B = \frac{1}{1 + 10^{\frac{(R_A - R_B)}{400}}}
  \]

These expected scores serve as a baseline for determining the performance of each player relative to their current ratings.

### 3. Score Determination Based on Game Outcome
After a match concludes, the actual scores for both players are determined based on their final scores. The difference in scores directly influences the resulting rating adjustments. The scoring framework is outlined as follows:

- **Winning Scenarios**:
  - A large victory reflects a decisive win by Player A.
  - A narrow victory indicates a close win by Player A.
  
- **Losing Scenarios**:
  - A narrow loss suggests Player A was competitive but did not win.
  - A large loss indicates a significant defeat for Player A.

- **Draw Scenario**:
  - If both players achieve equal scores, it results in a draw.

### 4. Dynamic Scoring Framework
Based on the score difference, the actual scores for Player A can be determined through predefined categories that represent the performance level:

- **Complete Victory**: A decisive win (score difference at maximum).
- **Close Victory**: A narrow win.
- **Draw**: Equal scores.
- **Close Loss**: A narrow loss.
- **Significant Loss**: A substantial loss.

### 5. Rating Adjustment Calculation
Once the actual scores are determined, the Elo ratings for both players are updated using the following formulas:

- **New Rating for Player A**:
  \[
  R'_A = R_A + K \times (S_A - E_A)
  \]

- **New Rating for Player B**:
  \[
  R'_B = R_B + K \times (S_B - E_B)
  \]

Where:
- \( R'_A \) and \( R'_B \) are the new ratings for Player A and Player B, respectively.
- \( R_A \) and \( R_B \) are the current ratings for Player A and Player B.
- \( K \) is a constant that determines the sensitivity of the rating adjustments.
- \( S_A \) and \( S_B \) are the actual scores achieved by Player A and Player B, respectively.
- \( E_A \) and \( E_B \) are the expected scores calculated for Player A and Player B.

### 6. Implementation Considerations
- The dynamic scoring system should be implemented in a way that seamlessly integrates with existing rating systems.
- Regular evaluations of the scoring system may be necessary to ensure it remains effective and fair, considering feedback from players and tournament organizers.

## Conclusion
This dynamic scoring system enhances the traditional Elo rating framework by incorporating a more detailed assessment of player performance based on actual match scores. By considering both the outcome and the margin of victory or defeat, the system aims to provide a fairer and more accurate representation of player skill levels in competitive environments.



## Notes

In the scenario where the **opponent wins by a narrow margin** (11–10) but has a **much higher rank (60) compared to the player's lower rank (12.3)**, it’s possible for the **opponent's rating to decrease despite the win**. This happens because the Elo system takes into account both the expected result based on rankings and the actual outcome.

Here’s why:

1. **Expected Score Calculation**:
   The **higher-ranked opponent (rank 60)** is expected to win easily against the **lower-ranked player (rank 12.3)**. Therefore, the expected score for the opponent is close to 1 (near certainty of winning), and the expected score for the player is close to 0 (low chance of winning).

2. **Actual Result**:
   The opponent did win, but the **narrow margin of 11-10** indicates that the player put up a strong performance, almost winning the game. This actual result is far closer than what the rankings would have predicted.

3. **Adjustment in Ratings**:
   - The Elo system works by comparing the expected result to the actual result.
   - If the **opponent’s expected score** was much higher than the actual result (a narrow win), their performance was worse than expected.
   - Even though the opponent won, their rating could decrease because they didn’t win as convincingly as expected.
   - The player’s **rating will increase** because they performed better than expected, coming close to beating a much stronger opponent.

### Outcome:
- The **opponent's rating** might decrease because the system predicted a much easier victory. A close win suggests they underperformed compared to expectations.
- The **player's rating** will likely increase despite the loss because they performed better than anticipated against a stronger opponent.

### Conclusion:
Yes, in this case, it’s entirely possible for the **opponent’s rating to decrease** even though they won, because the margin of victory was very narrow against a much lower-rated player, which means they performed below expectations.


If you decide to implement **all the dynamic K-factor adjustments together**, you'll create a more sophisticated and responsive Elo rating system that considers multiple aspects of a player's profile and match context. Here's a combined formula and an approach for doing that, while balancing the various factors.

### Combined Dynamic K-Factor Formula

To implement all the factors together, you can use a **weighted formula** that incorporates each adjustment as a multiplier on the base K-factor. Here's a structure for combining the key factors:

\[
K = K_{\text{base}} \times (1 + W_1 \cdot E) \times (1 + W_2 \cdot \frac{R_{\text{max}} - R_{\text{player}}}{R_{\text{max}}}) \times (1 + W_3 \cdot \frac{S_{\text{win}} - S_{\text{loss}}}{T}) \times (1 + W_4 \cdot \frac{|R_{\text{opponent}} - R_{\text{player}}|}{R_{\text{max}}}) \times (1 + W_5 \cdot I) \times (1 + W_6 \cdot \frac{\sigma^2}{\sigma_{\text{max}}}) \times (1 + W_7 \cdot \frac{A_{\text{inactive}}}{A_{\text{max}}})
\]

Where:
- \( K_{\text{base}} \): The base K-factor (e.g., 20 or 30, typically set depending on the system).
- \( W_1, W_2, \ldots W_7 \): Weights to control the impact of each factor. You can fine-tune these based on how strongly you want each factor to affect the overall K-factor.
- \( E \): Experience factor, based on the number of games played (higher experience means lower K).
- \( R_{\text{max}} \): The maximum rating in your system (e.g., 3000 or 4000, depending on the rating range).
- \( R_{\text{player}} \): The player's current rating.
- \( S_{\text{win}}, S_{\text{loss}} \): Number of consecutive wins and losses (performance consistency factor).
- \( T \): A constant to normalize the streak impact (e.g., 10).
- \( R_{\text{opponent}} \): The rating of the opponent (used for calculating rating difference).
- \( I \): Importance of the match (e.g., set to 1.0 for regular matches, 1.5 for finals).
- \( \sigma \): Rating uncertainty (standard deviation) in a Glicko-like system (used for uncertain player adjustments).
- \( \sigma_{\text{max}} \): Maximum uncertainty level, which you define (e.g., 400 in a Glicko system).
- \( A_{\text{inactive}} \): Days or matches a player has been inactive (used to increase K for returning players).
- \( A_{\text{max}} \): Maximum period of inactivity considered before it stops increasing K (e.g., 365 days).

### Breakdown of Each Factor

1. **Experience Factor \( (1 + W_1 \cdot E) \)**:
   - Formula: \( E = \frac{1}{1 + N} \), where \( N \) is the number of games played.
   - Impact: Lowers K-factor for more experienced players, as their rating is more established.

2. **Rating Range Factor \( (1 + W_2 \cdot \frac{R_{\text{max}} - R_{\text{player}}}{R_{\text{max}}}) \)**:
   - Higher K-factor for lower-rated players, giving them faster rating adjustments, while higher-rated players get more stable changes.

3. **Performance Consistency Factor \( (1 + W_3 \cdot \frac{S_{\text{win}} - S_{\text{loss}}}{T}) \)**:
   - Adjusts K-factor based on winning or losing streaks. Winning streaks increase K, allowing faster upward adjustments.

4. **Opponent Rating Difference Factor \( (1 + W_4 \cdot \frac{|R_{\text{opponent}} - R_{\text{player}}|}{R_{\text{max}}}) \)**:
   - Upsets (when a lower-rated player defeats a higher-rated opponent) lead to bigger rating changes, rewarding underdog victories.

5. **Match Importance Factor \( (1 + W_5 \cdot I) \)**:
   - Important matches (e.g., finals or tournaments) have a larger K-factor to reflect their significance.

6. **Rating Uncertainty Factor \( (1 + W_6 \cdot \frac{\sigma^2}{\sigma_{\text{max}}}) \)**:
   - Players with more uncertain ratings (higher \( \sigma \)) get a larger K-factor, allowing their ratings to fluctuate more until they stabilize.

7. **Activity Factor \( (1 + W_7 \cdot \frac{A_{\text{inactive}}}{A_{\text{max}}}) \)**:
   - Players returning from inactivity have a larger K-factor to allow their ratings to adjust quickly when they return to competitive play.

### Example Calculation

Let’s assume you have the following parameters for a player:
- \( K_{\text{base}} = 20 \)
- Games played: \( N = 50 \)
- Player rating: \( R_{\text{player}} = 1500 \)
- Opponent rating: \( R_{\text{opponent}} = 1600 \)
- Streak: 5 wins and 1 loss.
- Match importance: Regular match (\( I = 1.0 \)).
- Uncertainty \( \sigma = 200 \)
- Days inactive: 30 days.

You could plug these into the formula to calculate the K-factor:

1. Experience Factor: \( 1 + W_1 \cdot \frac{1}{1 + 50} \)
2. Rating Range Factor: \( 1 + W_2 \cdot \frac{3000 - 1500}{3000} = 1 + W_2 \cdot 0.5 \)
3. Consistency Factor: \( 1 + W_3 \cdot \frac{5 - 1}{10} = 1 + W_3 \cdot 0.4 \)
4. Opponent Rating Factor: \( 1 + W_4 \cdot \frac{1600 - 1500}{3000} = 1 + W_4 \cdot 0.033 \)
5. Match Importance: \( 1 + W_5 \cdot 1.0 \)
6. Rating Uncertainty: \( 1 + W_6 \cdot \frac{200^2}{400^2} = 1 + W_6 \cdot 0.25 \)
7. Inactivity: \( 1 + W_7 \cdot \frac{30}{365} \)

After calculating these, multiply them together with the base \( K_{\text{base}} = 20 \) to get the final dynamic K-factor.

### Advantages of Using All Factors Together
1. **Holistic Approach**: The system adapts to various dimensions of player performance, including skill, activity, match importance, and uncertainty.
2. **More Accurate Ranking**: Players who are actively improving, overcoming high-rated opponents, or performing well in important matches will have more significant rating gains, while stable, experienced players will have gradual changes.
3. **Dynamic Flexibility**: By adjusting the weights \( W_1, W_2, \ldots W_7 \), you can fine-tune the importance of each factor to suit the needs of your rating system.

### Potential Challenges
1. **Complexity**: The combined approach introduces more complexity into the Elo system, which could be computationally heavier and harder to interpret for users.
2. **Overfitting**: If the system is over-tuned, it might result in volatile ratings or make the system too sensitive to minor factors.

By implementing all these factors together, your Elo system will become more responsive and reflective of real-world dynamics, providing fairer and more accurate rating updates.