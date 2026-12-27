---
desc: Element
---

Three blocks without blank lines
.
@[example](button1)
@[example](button2)
@[example](button3)

.
<example-button1/>
<example-button2/>
<example-button3/>
.

Adjacent blocks at the end of input
.
@[example](one)
@[example](two)
.
<example-one/>
<example-two/>
.

A paragraph immediately following the group keeps the links inline
.
@[example](one)
@[example](two)
text
.
<p>@<a href="one">example</a>
@<a href="two">example</a>
text</p>
.

A paragraph immediately preceding the group keeps the links inline
.
text
@[example](one)
@[example](two)
.
<p>text
@<a href="one">example</a>
@<a href="two">example</a></p>
.
