
import re

def check_css(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Check for unclosed comments
    if '/*' in content:
        # Find all starts
        starts = [m.start() for m in re.finditer(r'/\*', content)]
        # Find all ends
        ends = [m.start() for m in re.finditer(r'\*/', content)]
        
        if len(starts) > len(ends):
            last_start = starts[-1]
            line_num = content[:last_start].count('\n') + 1
            print(f"Error: Unclosed comment starting at line {line_num}")
            return

    # Check braces (simplified version on full content)
    stack = []
    lines = content.split('\n')
    for i, line in enumerate(lines):
        # Remove comments from line key for brace counting? 
        # Actually complex with multi-line comments. 
        # Let's just strip known comments first? 
        # A simple stack check on raw text can fail if braces are in comments.
        # But let's trust the previous check passed, so maybe just comments are the issue.
        pass

    print("Comments check passed.")

if __name__ == "__main__":
    check_css('src/index.css')
