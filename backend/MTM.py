class MultiTapeTuringMachine:
    def __init__(self, states, input_symbols, tape_symbols, transitions, initial_state, blank_symbol='B', final_states=None, num_tapes=2):
        self.states = states
        self.input_symbols = input_symbols
        self.tape_symbols = tape_symbols
        self.transitions = transitions
        self.initial_state = initial_state
        self.blank_symbol = blank_symbol
        self.final_states = final_states or set()
        self.num_tapes = num_tapes
        
        self.tapes = [[blank_symbol] for _ in range(num_tapes)]
        self.heads = [0] * num_tapes
        self.current_state = initial_state
        self.step_count = 0

    def load_input(self, input_string):
        # Reset everything
        self.tapes = [[self.blank_symbol] for _ in range(self.num_tapes)]
        self.tapes[0] = list(input_string) if input_string else [self.blank_symbol]
        self.heads = [0] * self.num_tapes
        self.current_state = self.initial_state
        self.step_count = 0

    def step(self):
        if self.current_state in self.final_states:
            return False

        current_reads = tuple(self.tapes[i][self.heads[i]] for i in range(self.num_tapes))
        lookup_key = (self.current_state, current_reads)
        
        if lookup_key not in self.transitions:
            return False 

        next_state, writes, moves = self.transitions[lookup_key]

        for i in range(self.num_tapes):
            self.tapes[i][self.heads[i]] = writes[i]
            
            if moves[i] == 'R':
                self.heads[i] += 1
            elif moves[i] == 'L':
                self.heads[i] -= 1
            
            # Expansion logic
            if self.heads[i] < 0:
                self.tapes[i].insert(0, self.blank_symbol)
                self.heads[i] = 0
            elif self.heads[i] >= len(self.tapes[i]):
                self.tapes[i].append(self.blank_symbol)

        self.current_state = next_state
        self.step_count += 1
        return True

    def get_status(self):
        return {
            "state": self.current_state,
            "tapes": ["".join(t) for t in self.tapes],
            "heads": self.heads,
            "steps": self.step_count
        }