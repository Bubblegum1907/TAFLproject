from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from MTM import MultiTapeTuringMachine

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

transitions = {
    ('q_seek', ('0', '0', 'B')): ('q_seek', ('0', '0', 'B'), ('R', 'R', 'S')),
    ('q_seek', ('0', '1', 'B')): ('q_seek', ('0', '1', 'B'), ('R', 'R', 'S')),
    ('q_seek', ('1', '0', 'B')): ('q_seek', ('1', '0', 'B'), ('R', 'R', 'S')),
    ('q_seek', ('1', '1', 'B')): ('q_seek', ('1', '1', 'B'), ('R', 'R', 'S')),
    
    # If one input is shorter, keep seeking on the other
    ('q_seek', ('B', '0', 'B')): ('q_seek', ('B', '0', 'B'), ('S', 'R', 'S')),
    ('q_seek', ('B', '1', 'B')): ('q_seek', ('B', '1', 'B'), ('S', 'R', 'S')),
    ('q_seek', ('0', 'B', 'B')): ('q_seek', ('0', 'B', 'B'), ('R', 'S', 'S')),
    ('q_seek', ('1', 'B', 'B')): ('q_seek', ('1', 'B', 'B'), ('R', 'S', 'S')),

    # Both reached the end, move back to last digits
    ('q_seek', ('B', 'B', 'B')): ('q_add0', ('B', 'B', 'B'), ('L', 'L', 'S')),

    # We read from 0 & 1, write to 2, and move all three Left.
    ('q_add0', ('0', '0', 'B')): ('q_add0', ('0', '0', '0'), ('L', 'L', 'L')),
    ('q_add0', ('0', '1', 'B')): ('q_add0', ('0', '1', '1'), ('L', 'L', 'L')),
    ('q_add0', ('1', '0', 'B')): ('q_add0', ('1', '0', '1'), ('L', 'L', 'L')),
    ('q_add0', ('1', '1', 'B')): ('q_add1', ('1', '1', '0'), ('L', 'L', 'L')),
    
    # Handling uneven lengths during addition
    ('q_add0', ('B', '0', 'B')): ('q_add0', ('B', '0', '0'), ('S', 'L', 'L')),
    ('q_add0', ('B', '1', 'B')): ('q_add0', ('B', '1', '1'), ('S', 'L', 'L')),
    ('q_add0', ('0', 'B', 'B')): ('q_add0', ('0', 'B', '0'), ('L', 'S', 'L')),
    ('q_add0', ('1', 'B', 'B')): ('q_add0', ('1', 'B', '1'), ('L', 'S', 'L')),
    
    ('q_add0', ('B', 'B', 'B')): ('HALT',   ('B', 'B', 'B'), ('S', 'S', 'S')),

    ('q_add1', ('0', '0', 'B')): ('q_add0', ('0', '0', '1'), ('L', 'L', 'L')),
    ('q_add1', ('0', '1', 'B')): ('q_add1', ('0', '1', '0'), ('L', 'L', 'L')),
    ('q_add1', ('1', '0', 'B')): ('q_add1', ('1', '0', '0'), ('L', 'L', 'L')),
    ('q_add1', ('1', '1', 'B')): ('q_add1', ('1', '1', '1'), ('L', 'L', 'L')),
    
    ('q_add1', ('B', '0', 'B')): ('q_add0', ('B', '0', '1'), ('S', 'L', 'L')),
    ('q_add1', ('B', '1', 'B')): ('q_add1', ('B', '1', '0'), ('S', 'L', 'L')),
    ('q_add1', ('0', 'B', 'B')): ('q_add0', ('0', 'B', '1'), ('L', 'S', 'L')),
    ('q_add1', ('1', 'B', 'B')): ('q_add1', ('1', 'B', '0'), ('L', 'S', 'L')),
    
    # Final carry if both inputs end
    ('q_add1', ('B', 'B', 'B')): ('HALT',   ('B', 'B', '1'), ('S', 'S', 'S')),
}

tm = MultiTapeTuringMachine(
    states={'q_seek', 'q_add0', 'q_add1', 'HALT'},
    input_symbols={'0', '1'},
    tape_symbols={'0', '1', 'B'},
    transitions=transitions,
    initial_state='q_seek',
    blank_symbol='B',
    final_states={'HALT'},
    num_tapes=3
)

@app.get("/reset")
def reset_machine(input_str: str = "11+1"):
    nums = input_str.replace(" ", "+").split("+")
    n1 = nums[0] if len(nums) > 0 else "0"
    n2 = nums[1] if len(nums) > 1 else "0"
    
    tm.load_input(n1)       
    tm.tapes[1] = list(n2) 
    tm.tapes[2] = ["B"]    
    tm.heads = [0, 0, 0]
    tm.current_state = 'q_seek'
    tm.step_count = 0
    return tm.get_status()

@app.get("/step")
def step_machine():
    active = tm.step()
    res = tm.get_status()
    res["active"] = active
    return res

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)