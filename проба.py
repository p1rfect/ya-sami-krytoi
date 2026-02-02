from abc import ABC, abstractmethod
import json
from datetime import datetime
import random

class Board:
    def __init__(self):
        self.cells = [' ' for _ in range(9)]
    
    def display(self):
        print("\n  0 1 2")
        for i in range(3):
            row = self.cells[i*3:(i+1)*3]
            print(f"{i} {' '.join(row)}")

    def make_move(self, position, symbol):
        if self.cells[position] == ' ':
            self.cells[position] = symbol
            return True
        return False
    
    def is_full(self):
        return ' ' not in self.cells  # ✅ Исправлено!
    
    def get_winner(self):
        wins = [
            [0,1,2], [3,4,5], [6,7,8],
            [0,3,6], [1,4,7], [2,5,8],
            [0,4,8], [2,4,6]
        ]
        
        for combo in wins:
            a, b, c = combo
            if (self.cells[a] != ' ' and 
                self.cells[a] == self.cells[b] == self.cells[c]):
                return self.cells[a]
        return None  # ✅ Исправлено!


class Player(ABC):  # ✅ Добавил ABC
    def __init__(self, name, symbol):
        self.name = name
        self.symbol = symbol

    @abstractmethod
    def make_move(self, board):
        pass  # ✅ Исправлено


class HumanPlayer(Player):
    def make_move(self, board: Board):
        while True:
            try:
                move = input("Введите строку и столбец (например: '0 1'): ").split()
                row, col = int(move[0]), int(move[1])  # ✅ Преобразование в int
                position = row * 3 + col  # ✅ Без -1
                
                if 0 <= position <= 8 and board.make_move(position, self.symbol):
                    return True
                else:
                    print("Некорректный ход! Попробуйте снова.")
            except (ValueError, IndexError):
                print("Введите два числа через пробел (например: '0 1')")


class AIPlayer(Player):  # ✅ Исправил название
    def make_move(self, board):
        available = [i for i, cell in enumerate(board.cells) if cell == ' ']
        if available:
            position = random.choice(available)
            board.make_move(position, self.symbol)
            print(f"{self.name} походил на позицию {position // 3} {position % 3}")
            return True
        return False


class Game:
    def __init__(self, player1: Player, player2: Player):
        self.board = Board()
        self.players = [player1, player2]
        self.current_player = 0
        
    def play_turn(self):
        player = self.players[self.current_player]
        print(f"\nХодит {player.name} ({player.symbol})")

        self.board.display()
        player.make_move(self.board)

        winner = self.board.get_winner()
        if winner:
            self.board.display()
            print(f"\n🎉 Победил {player.name}!")
            return player  # ✅ Возвращаем объект игрока, а не имя
        
        if self.board.is_full():
            self.board.display()
            print(f"\n🤝 Ничья!")
            return None  # ✅ None для ничьей

        self.current_player = 1 - self.current_player
        return False  # Игра продолжается


class Stats:  # ✅ Было Statistics
    def __init__(self, filename="tic_tac_toe_stats.json"):
        self.filename = filename
        self.games = self.load_stats()

    def load_stats(self):
        try:
            with open(self.filename, 'r', encoding='utf-8') as f:
                return json.load(f)
        except FileNotFoundError:
            return []
    
    def save_stats(self):
        with open(self.filename, 'w', encoding='utf-8') as f:
            json.dump(self.games, f, ensure_ascii=False, indent=2)

    def add_game(self, player1, player2, winner, moves_count):
        game_record = {
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "player1": player1.name,
            "player2": player2.name,
            "winner": winner.name if winner else "Ничья",
            "moves": moves_count
        }
        self.games.append(game_record)
        self.save_stats()
    
    def show_stats(self):
        if not self.games:
            print("Статистика пуста")
            return
        
        print("\n=== Статистика игр ===")
        print(f"Всего игр: {len(self.games)}")
        
        wins = {}
        for game in self.games:
            winner = game["winner"]
            wins[winner] = wins.get(winner, 0) + 1
        
        print("\nПобедители:")
        for player, count in wins.items():
            print(f"  {player}: {count} побед")


def main():
    stats = Stats()  # ✅ Было Statistics
    
    print("=== Крестики-нолики ===")
    print("1. Играть против ИИ")
    print("2. Играть вдвоем")
    print("3. Посмотреть статистику")
    print("4. Выход")
    
    choice = input("Выберите режим: ")
    
    if choice == "1":
        player1 = HumanPlayer(input("Ваше имя: "), "X")
        player2 = AIPlayer("Компьютер", "O")  # ✅ Было APIplayer
        
    elif choice == "2":
        player1 = HumanPlayer(input("Имя первого игрока: "), "X")
        player2 = HumanPlayer(input("Имя второго игрока: "), "O")
    
    elif choice == "3":
        stats.show_stats()
        return
    
    elif choice == "4":
        return
    
    game = Game(player1, player2)
    moves_count = 0
    
    while True:
        result = game.play_turn()
        moves_count += 1
        
        if result is not False:
            # result - это объект игрока при победе или None при ничье
            stats.add_game(player1, player2, result, moves_count)
            break
    
    if input("\nСыграть еще? (да/нет): ").lower() == 'да':
        main()


if __name__ == "__main__":
    main()