import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Player = 'X' | 'O';
type Cell = Player | null;

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

function findWinner(board: Cell[]): { player: Player; line: number[] } | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a] as Player, line };
    }
  }
  return null;
}

const COLORS = {
  bg: '#0F172A',
  card: '#1E293B',
  cell: '#334155',
  win: '#22C55E',
  X: '#38BDF8',
  O: '#F472B6',
  text: '#F1F5F9',
  muted: '#94A3B8',
};

export default function App() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<Player>('X');
  const [starter, setStarter] = useState<Player>('X');
  const [score, setScore] = useState({ X: 0, O: 0, draw: 0 });

  const result = findWinner(board);
  const isDraw = !result && board.every(Boolean);
  const gameOver = Boolean(result) || isDraw;

  function play(index: number) {
    if (board[index] || gameOver) return;
    const next = [...board];
    next[index] = turn;
    setBoard(next);

    const win = findWinner(next);
    if (win) {
      setScore((s) => ({ ...s, [win.player]: s[win.player] + 1 }));
    } else if (next.every(Boolean)) {
      setScore((s) => ({ ...s, draw: s.draw + 1 }));
    } else {
      setTurn(turn === 'X' ? 'O' : 'X');
    }
  }

  function newRound() {
    // Alternate who starts each round
    const nextStarter = starter === 'X' ? 'O' : 'X';
    setStarter(nextStarter);
    setTurn(nextStarter);
    setBoard(Array(9).fill(null));
  }

  function resetAll() {
    setScore({ X: 0, O: 0, draw: 0 });
    setStarter('X');
    setTurn('X');
    setBoard(Array(9).fill(null));
  }

  let status: string;
  if (result) status = `${result.player} wins! 🎉`;
  else if (isDraw) status = "It's a draw 🤝";
  else status = `${turn}'s turn`;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>XO Game</Text>

      <View style={styles.scoreRow}>
        <ScoreBox label="X" value={score.X} color={COLORS.X} active={!gameOver && turn === 'X'} />
        <ScoreBox label="Draw" value={score.draw} color={COLORS.muted} active={false} />
        <ScoreBox label="O" value={score.O} color={COLORS.O} active={!gameOver && turn === 'O'} />
      </View>

      <Text
        style={[
          styles.status,
          { color: result ? COLORS.win : !gameOver ? COLORS[turn] : COLORS.text },
        ]}
      >
        {status}
      </Text>

      <View style={styles.board}>
        {board.map((cell, i) => {
          const winning = result?.line.includes(i);
          return (
            <Pressable
              key={i}
              onPress={() => play(i)}
              style={({ pressed }) => [
                styles.cell,
                winning && styles.cellWin,
                pressed && !cell && !gameOver && styles.cellPressed,
              ]}
              accessibilityLabel={`Cell ${i + 1}${cell ? `, ${cell}` : ', empty'}`}
            >
              <Text style={[styles.mark, { color: winning ? '#fff' : cell ? COLORS[cell] : 'transparent' }]}>
                {cell ?? ''}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.buttons}>
        <Pressable
          onPress={newRound}
          style={({ pressed }) => [styles.button, styles.primary, pressed && styles.buttonPressed]}
        >
          <Text style={styles.buttonText}>{gameOver ? 'Play again' : 'Restart round'}</Text>
        </Pressable>
        <Pressable
          onPress={resetAll}
          style={({ pressed }) => [styles.button, styles.secondary, pressed && styles.buttonPressed]}
        >
          <Text style={styles.buttonText}>Reset score</Text>
        </Pressable>
      </View>
    </View>
  );
}

function ScoreBox({ label, value, color, active }: { label: string; value: number; color: string; active: boolean }) {
  return (
    <View style={[styles.scoreBox, active && { borderColor: color }]}>
      <Text style={[styles.scoreLabel, { color }]}>{label}</Text>
      <Text style={styles.scoreValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 60,
  },
  title: {
    fontSize: 40,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 2,
    marginBottom: 24,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  scoreBox: {
    width: 90,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  scoreLabel: { fontSize: 16, fontWeight: '700' },
  scoreValue: { fontSize: 26, fontWeight: '800', color: COLORS.text },
  status: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  board: {
    width: 318,
    height: 318,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  cell: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: COLORS.cell,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellPressed: { opacity: 0.6 },
  cellWin: { backgroundColor: COLORS.win },
  mark: { fontSize: 56, fontWeight: '900' },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  primary: { backgroundColor: '#6366F1' },
  secondary: { backgroundColor: COLORS.card },
  buttonPressed: { opacity: 0.7 },
  buttonText: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
});
