# Code comments

Default to no comment. Rename the thing or simplify the code first.

Write one only for what the code cannot show:
- a browser, minifier or framework trap ("the minifier folds a timeline into the shorthand");
- a link to another file that breaks silently ("keep this name the same as on the home page card");
- where a magic number comes from ("the headline is 7.82em wide");
- why the obvious approach was not used ("next/link would not move the Tab position").

Do not write comments that:
- say what the next line, class, prop or function does;
- describe how the design looks or what an effect is for;
- repeat `AGENTS.md`, a type or a name;
- explain the change being made. That goes in the commit message.

Keep it to one line where possible. Before finishing, read every comment in the diff and delete each one
unless someone could break something without it.
