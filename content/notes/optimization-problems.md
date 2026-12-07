---
title: Optimization Problems
code: "1"
order: 3
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/1%20-%20Optimization%20Problems.pdf
---

Before any method can run, a question has to be written as a mathematical problem with a clearly separated objective, set of design variables, and feasible set. This chapter fixes that common form, defines global and local minimizers, explains the two ways in which a minimizer can fail to exist, and then models four concrete problems of increasing complexity. These are shortest distance, a bus stop on a highway, an electricity supply network, and a transportation plan. It uses the norms and the infimum from [Linear Algebra](/notes/linear-algebra/) and one-variable derivatives.

## The general problem

Every problem in the course has the same shape,

$$
P:\quad \begin{cases} \text{minimize} & f(x)\\ \text{subject to} & x\in S. \end{cases}
$$

Here $x=(x_1,\dots,x_n)^T\in\mathbb R^n$ collects the design variables, the numbers we are free to choose. The objective $f:S\to\mathbb R$ returns one real number that measures how good a choice is, smaller being better. The feasible set $S\subseteq\mathbb R^n$, also called the search space or design space, holds the allowed choices. A point of $S$ is called feasible. In practice $S$ is described by equations and inequalities, the constraints. If $S=\mathbb R^n$ the problem is unconstrained, and if $S=\emptyset$ the problem is infeasible. The lecture writes vectors with arrows, $\vec x$. These notes drop the arrows.

The older name for the subject is mathematical programming. "Programming" there means planning and has nothing to do with writing code.

**Example.** We have 20 m of fence and want a rectangular garden of largest area. The design variables are the side lengths $x=(x_1,x_2)^T$. The objective is the area $g(x)=x_1x_2$. The fence fixes the perimeter, $2x_1+2x_2=20$, and sides cannot be negative, so

$$
S=\{x\in\mathbb R^2: 2x_1+2x_2=20,\ x_1\ge0,\ x_2\ge0\},
$$

and the problem is to maximize $g$ on $S$. The point $(7,3)^T$ needs $2\cdot7+2\cdot3=20$ m of fence, so it is feasible with area $21$. The point $(7,5)^T$ has the larger area $35$ but needs $24$ m, so it is infeasible. This establishes that a better objective value is worthless if the point violates a constraint.

### From maximization to minimization

**Proposition.** Let $g:S\to\mathbb R$. A point $x^*\in S$ maximizes $g$ on $S$ if and only if it minimizes $-g$ on $S$, and in that case

$$
\max_{x\in S} g(x)=-\min_{x\in S}\bigl(-g(x)\bigr).
$$

**Proof.** Multiplying an inequality by $-1$ reverses it, so $g(x^*)\ge g(x)$ for all $x\in S$ holds exactly when $-g(x^*)\le -g(x)$ for all $x\in S$. The minimum value of $-g$ is then $-g(x^*)$, which is $-\max g$.

Geometrically the graph of $-g$ is the mirror image of the graph of $g$. The peak becomes the bottom of a valley at the same $x^*$. Only the sign of the optimal value changes, while the optimal point needs no correction. For this reason the course only develops a theory of minimization.

**Example.** A rectangle sits inside a right triangle with legs $a,b>0$ along the axes. One corner is at the right angle and the opposite corner $(x_1,x_2)$ lies on the hypotenuse. The hypotenuse is the line through $(a,0)$ and $(0,b)$, namely $x_1/a+x_2/b=1$, or $bx_1+ax_2=ab$ after multiplying by $ab$. The problem is

$$
\text{maximize } g(x)=x_1x_2\quad\text{subject to } x\in S=\{x\in\mathbb R^2: bx_1+ax_2=ab,\ x_1\ge0,\ x_2\ge0\}.
$$

The hypotenuse belongs to $S$, not to $g$. It decides which rectangles are allowed and does not change the area of a given rectangle. With $a=8$, $b=6$ the constraint reads $3x_1+4x_2=24$. The point $(2,9/2)^T$ gives $6+18=24$, so it is feasible with area $9$. The point $(6,3)^T$ gives $18+12=30\ne24$, so it is infeasible even though its area $18$ is larger.

As a minimization we take $-g$ and eliminate $x_2=b-\tfrac ba x_1$,

$$
\begin{aligned}
-g(x_1)&=-x_1\Bigl(b-\frac ba x_1\Bigr)=\frac ba\bigl(x_1^2-ax_1\bigr)\\
&=\frac ba\Bigl(\bigl(x_1-\tfrac a2\bigr)^2-\tfrac{a^2}4\Bigr)=\frac ba\bigl(x_1-\tfrac a2\bigr)^2-\frac{ab}4.
\end{aligned}
$$

A square is nonnegative, so the smallest value is $-ab/4$, attained at $x_1^*=a/2$, where $x_2^*=b-\tfrac ba\cdot\tfrac a2=b/2$. Both coordinates are nonnegative, so this point is feasible. Hence $\max g=-\min(-g)=ab/4$. This establishes that the best rectangle is $x^*=(a/2,b/2)^T$ for every triangle, and it covers half of the triangle's area $ab/2$. For the garden the same computation with $x_2=L/2-x_1$ gives the square $(L/4,L/4)^T$ with area $L^2/16$, which is $(5,5)^T$ and $25$ m² for $L=20$.

## Minimizers

Solving $P$ produces an optimal value and an optimal point. The point is what we actually use, so it gets the name $x^*$.

**Definition.** A point $x^*\in S$ is a global minimizer of $f$ on $S$ if $f(x^*)\le f(x)$ for all $x\in S$. It is a strict global minimizer if $f(x^*)<f(x)$ for all $x\in S$ with $x\ne x^*$. The value $f(x^*)$ is the minimum, written $\min_{x\in S}f(x)$.

**Example.** Let $f(x)=c(x-p)^2+q$ on $S=\mathbb R$. Then $f(x)-f(p)=c(x-p)^2$, which for $x\ne p$ has the sign of $c$. If $c>0$, then $x^*=p$ is a strict global minimizer with minimum $q$. If $c=0$, the function is constant, every point is a global minimizer and none is strict. If $c<0$, then $f(x)\to-\infty$ as $|x|\to\infty$ and there is no minimizer. This establishes that the sign of $c$ alone decides existence and strictness, while $p$ shifts and $q$ lifts the graph.

Certifying a global minimizer requires knowledge of $f$ on all of $S$. The methods of this course only inspect $f$ and its derivatives near one point, so the natural object for them is a weaker notion.

**Definition.** A point $x^*\in S$ is a local minimizer of $f$ on $S$ if there is $\epsilon>0$ such that $f(x^*)\le f(x)$ for all $x\in S$ with $\|x-x^*\|<\epsilon$. It is a strict local minimizer if the inequality is strict for $x\ne x^*$ in that neighbourhood.

Every global minimizer is a local minimizer, since it beats all feasible points and in particular the nearby ones. The converse is false.

**Counterexample.** Let $f(x)=3x^4-4x^3-12x^2$ on $\mathbb R$. Then

$$
f'(x)=12x^3-12x^2-24x=12x(x+1)(x-2),
$$

so the stationary points are $-1,0,2$ with $f(-1)=3+4-12=-5$, $f(0)=0$ and $f(2)=48-32-48=-32$. The sign of $f'$ changes from negative to positive at $-1$ and $2$ and from positive to negative at $0$. Thus $-1$ and $2$ are local minimizers and $0$ is a local maximizer. Since $f(x)\to\infty$ as $|x|\to\infty$ and $f(2)<f(-1)$, the point $x^*=2$ is the global minimizer, and $-1$ is a local minimizer that is not global.

### When there is no minimizer

Nothing guarantees that $P$ has a solution. A global minimizer can fail to exist in two ways.

First, $f$ can be unbounded below on $S$. For $f(x)=x^3-3x$ on $\mathbb R$, $f(x)\to-\infty$ as $x\to-\infty$, for instance $f(-10)=-1000+30=-970$. The point $x=1$ is still a local minimizer with $f(1)=-2$.

Second, $f$ can be bounded below with an infimum that is never attained. For $f(x)=e^{-x}$ on $\mathbb R$, $f(x)>0$ for every $x$ and $\inf f=0$, but no $x$ gives $0$. Every point is beaten by the points to its right, so there is not even a local minimizer.

There are two remedies. We can restrict $S$, or we can settle for local minimizers. Restricting $x^3-3x$ to $S=[0,3]$, the only stationary point inside is $x=1$ with $f(1)=-2$, and the endpoints give $f(0)=0$ and $f(3)=18$, so $x^*=1$ becomes the global minimizer. Restricting $e^{-x}$ to $[0,5]$, the function is decreasing and the minimizer is the endpoint $x^*=5$ with value $e^{-5}\approx0.0067$.

**Theorem.** If $S\subseteq\mathbb R^n$ is nonempty, closed and bounded and $f:S\to\mathbb R$ is continuous, then $f$ has a global minimizer on $S$.

**Proof idea.** This is the Weierstrass extreme value theorem, which the lecture states without proof. Closed means $S$ contains its boundary points and bounded means it lies in some ball. The set $[0,5]$ is both, $\mathbb R$ is not bounded and $(0,5)$ is not closed. The hypotheses are sufficient, not necessary. The function $x^2$ on the unbounded set $\mathbb R$ has a minimizer anyway.

**Remark.** The notation $\arg\min_{x\in S}f(x)$ denotes the set of all global minimizers, while $\min_{x\in S}f(x)$ denotes the value. For $f(x)=(x^2-1)^2$ on $\mathbb R$ we have $\min f=0$ and $\arg\min f=\{-1,1\}$, two minimizers, neither strict. Because $\arg\min$ is a set, a single solution is called $x^*$ rather than written as $x^*=\arg\min f$.

**Example.** Let $f(x)=x^3-6x^2+9x+1$. Then $f'(x)=3(x^2-4x+3)=3(x-1)(x-3)$, with $f(1)=5$ (a local maximum) and $f(3)=27-54+27+1=1$ (a local minimum).

On $S=\mathbb R$ we have $f(-10)=-1000-600-90+1=-1689$ and $f\to-\infty$ as $x\to-\infty$, so there is no global minimizer and $x=3$ is only a local minimizer.

On $S=[0,5]$ a global minimizer exists by the theorem, and it is either an interior stationary point or an endpoint. The candidates give $f(0)=1$, $f(1)=5$, $f(3)=1$, $f(5)=125-150+45+1=21$. Two points tie. As a check, $f(x)-1=x(x-3)^2\ge0$ for $x\ge0$, with equality exactly at $0$ and $3$. Hence $\arg\min f=\{0,3\}$, $\min f=1$, and neither minimizer is strict.

On $S=[-1,5]$ the new endpoint gives $f(-1)=-1-6-9+1=-15$, below every other candidate. Then $x^*=-1$ is the strict global minimizer and $x=3$ remains a local minimizer that is not global. This establishes the recipe for a continuous differentiable function on a closed interval. Collect the interior stationary points and the endpoints, evaluate $f$ at each, and the smallest value wins.

## Shortest distance

The first modelling question is the distance between two points $A,B\in\mathbb R^N$. Distances are measured with a norm.

**Definition.** For $x\in\mathbb R^N$ the 2-norm is $\|x\|_2=(x_1^2+\dots+x_N^2)^{1/2}$, and the distance between two points is $d(A,B)=\|A-B\|_2$.

Other norms give other distances, for example $\|x\|_1=|x_1|+\dots+|x_N|$ and $\|x\|_\infty=\max_i|x_i|$. For $A=(1,2)^T$ and $B=(4,6)^T$ we have $A-B=(-3,-4)^T$, so $\|A-B\|_2=\sqrt{9+16}=5$, $\|A-B\|_1=7$ and $\|A-B\|_\infty=4$. A general distance function is a metric, but in this course every distance comes from a norm, and $\|\cdot\|$ without index means the 2-norm.

### Both points free

If both $A$ and $B$ are design variables, the problem has $2N$ unknowns, $S=\mathbb R^{2N}$, and objective $f(A,B)=\bigl(\sum_i(a_i-b_i)^2\bigr)^{1/2}$. Every term is a square, so $f\ge0$ with equality exactly when $A=B$. Every pair with $A=B$ is a global minimizer, none is strict, and the minimum is $0$. The answer is correct and uninformative. The missing constraint made the problem empty of content.

### Closest point of a line

**Lemma.** Let $d:S\to[0,\infty)$. Then $x^*$ minimizes $d$ on $S$ if and only if it minimizes $d^2$ on $S$.

**Proof.** For $s,t\ge0$ we have $s\le t$ exactly when $s^2\le t^2$, because $t\mapsto t^2$ is strictly increasing on $[0,\infty)$. The inequalities $d(x^*)\le d(x)$ and $d(x^*)^2\le d(x)^2$ are therefore equivalent for every $x$.

**Example.** Fix $A=(3,3)^T$ and let $B=(x_1,x_2)^T$ lie on the line $L=\{x_1+2x_2=4\}$. By the lemma we minimize $g=(x_1-3)^2+(x_2-3)^2$. Substituting $x_1=4-2x_2$,

$$
g(x_2)=(1-2x_2)^2+(x_2-3)^2=5x_2^2-10x_2+10.
$$

This parabola opens upwards, so its stationary point $g'(x_2)=10x_2-10=0$, $x_2=1$, is the global minimizer. Then $x_1=2$, $B^*=(2,1)^T$ and $d(A,B^*)=\sqrt{1+4}=\sqrt5\approx2.24$. The vector $A-B^*=(1,2)^T$ is orthogonal to the direction $(2,-1)^T$ of the line, since $2-2=0$. This establishes that the closest point is the foot of the perpendicular from $A$.

**Example.** A road starts at $(4,2)^T$ and follows the line $x_1+x_2=6$ in the direction of increasing $x_1$. The feasible set now has a second constraint,

$$
S=\{x\in\mathbb R^2: x_1+x_2=6,\ x_1\ge4\}.
$$

We find the point of $S$ closest to $A=(1,1)^T$. With $x_2=6-x_1$,

$$
g(x_1)=(x_1-1)^2+(5-x_1)^2=2x_1^2-12x_1+26=2(x_1-3)^2+8.
$$

Without the inequality the minimizer is $x_1=3$, the perpendicular foot $(3,3)^T$ with distance $\sqrt8\approx2.83$. That point violates $x_1\ge4$. On $x_1\ge4$ the square $(x_1-3)^2$ increases with $x_1$, so the minimizer is the smallest allowed value $x_1=4$. Thus $B^*=(4,2)^T$ with $g(4)=10$ and $d(A,B^*)=\sqrt{10}\approx3.16$. Here $A-B^*=(-3,-1)^T$ and the road direction $(1,-1)^T$ give the inner product $-3+1=-2\ne0$. This establishes two facts. The perpendicular rule holds only when the perpendicular foot is feasible, and adding a constraint shrinks $S$, so the minimum can stay the same or grow but never decrease.

**Remark.** The shortest path between two points on a sphere, staying on the surface, is a different kind of problem. The unknown is a whole curve rather than a point of $\mathbb R^n$, which belongs to the calculus of variations and lies outside this course.

## Bus stop on a highway

Two places $A=(a_1,a_2)$ and $B=(b_1,b_2)$ are given, and a highway is the curve $H=\{(x,y):F(x,y)=0\}$. We place one stop $P=(x,y)$ on the highway so that the total way from $A$ to $P$ and from $P$ to $B$ is shortest,

$$
\text{minimize } f(x,y)=\|P-A\|+\|B-P\|\quad\text{subject to }(x,y)\in H.
$$

The constraint $F(x,y)=0$ belongs under "subject to", not inside the objective. The points $A$ and $B$ are data, not variables.

### A straight highway

Let $F(x,y)=y$, so the highway is the $x$-axis, and let $A=(0,a)$, $B=(L,b)$ with $a,b,L>0$. On the highway $P=(x,0)$, and the constraint removes one variable,

$$
f(x)=(x^2+a^2)^{1/2}+\bigl((L-x)^2+b^2\bigr)^{1/2},\qquad
f'(x)=\frac{x}{(x^2+a^2)^{1/2}}-\frac{L-x}{((L-x)^2+b^2)^{1/2}}.
$$

The two terms of $f'$ can cancel only when $x$ and $L-x$ have the same sign, which on the relevant range means $0<x<L$. Moving the second term across, squaring and cancelling $x^2(L-x)^2$ gives $b^2x^2=a^2(L-x)^2$. Taking positive roots, $bx=a(L-x)$, so

$$
x^*=\frac{aL}{a+b}.
$$

Since $f\to\infty$ as $|x|\to\infty$ and this is the only stationary point, it is the global minimizer. With $L-x^*=bL/(a+b)$ each root contains the factor $(L^2+(a+b)^2)^{1/2}$, and

$$
f(x^*)=\frac{a}{a+b}\bigl(L^2+(a+b)^2\bigr)^{1/2}+\frac{b}{a+b}\bigl(L^2+(a+b)^2\bigr)^{1/2}=\bigl((a+b)^2+L^2\bigr)^{1/2},
$$

the straight distance from $B$ to the mirror image $(0,-a)$ of $A$. The condition $f'(x^*)=0$ says that $x/d(A,P)=(L-x)/d(P,B)$. These are the cosines of the angles the two roads make with the highway, so the roads leave the stop at equal angles, like light reflected in a mirror.

**Example.** For $A=(0,3)$ and $B=(12,6)$ the stop is $x^*=3\cdot12/9=4$, and the total way is $(9^2+12^2)^{1/2}=\sqrt{225}=15$ km, made of $d(A,P)=5$ and $d(P,B)=10$. The cosines are $4/5=8/10$. This establishes the optimal stop and confirms the equal-angle condition numerically.

### Squaring the distances

The lemma above lets us square a single distance without moving the minimizer. For $(x^2+9)^{1/2}$ and $x^2+9$ the minimizer is $x^*=0$ in both cases, with values $3$ and $9$. The lemma does not apply term by term to a sum of distances.

**Counterexample.** On the straight highway, replace each distance by its square,

$$
h(x)=(x^2+a^2)+\bigl((L-x)^2+b^2\bigr),\qquad h'(x)=4x-2L.
$$

The minimizer is $x=L/2$, the midpoint, independent of $a$ and $b$. For $A=(0,3)$, $B=(12,6)$ this gives $x=6$ and

$$
f(6)=(36+9)^{1/2}+(36+36)^{1/2}=\sqrt{45}+\sqrt{72}\approx6.708+8.485\approx15.19>15=f(4).
$$

So minimizing $d_1^2+d_2^2$ is a different problem from minimizing $d_1+d_2$. Squaring penalises the long road more than the short one and pulls the stop to the middle. The two stops agree only when $aL/(a+b)=L/2$, that is $a=b$. Squaring the whole objective $(d_1+d_2)^2$ is allowed by the lemma, but the cross term $2d_1d_2$ keeps the roots, so nothing is gained.

[[BusStop]]

**Example.** A railway is the line $x=2$, and towns lie at $A=(-4,0)$ and $B=(11,20)$ km. The constraint $F(x,y)=x-2=0$ removes $x$, and with $P=(2,y)$,

$$
f(y)=(36+y^2)^{1/2}+\bigl(81+(20-y)^2\bigr)^{1/2},
$$

where $36=(2+4)^2$ and $81=(11-2)^2$. As before, $f'(y)=0$ forces $0<y<20$, and squaring gives $81y^2=36(20-y)^2$, so $9y=6(20-y)$ and $y=8$. Then $f(8)=\sqrt{100}+\sqrt{225}=25$ km. The straight distance is $d(A,B)=(15^2+20^2)^{1/2}=25$ km. This establishes that $P^*=(2,8)$ lies where the segment $AB$ crosses the railway, so the constraint costs nothing here. This check is unavailable when both towns lie on the same side.

## Electricity supply

Four buildings receive electricity by wires from one supply point. Building $A$ is the disc with centre $c_A=(1,4)^T$ and radius $2$, $B$ is the disc with centre $c_B=(9,5)^T$ and radius $1$, $C$ is the square $[2,4]\times[-3,-1]$ and $D$ is the rectangle $[6,8]\times[-2,2]$. Every wire starts at the supply point $x_0$ and ends at a connection point $x_k$ chosen inside building $k$. A wire may cross a building at no extra cost. The problem is

$$
\begin{aligned}
\text{minimize}\quad & f(x_0,x_A,x_B,x_C,x_D)=\sum_{k\in\{A,B,C,D\}}\|x_0-x_k\|_2\\
\text{subject to}\quad & x_A\in A,\ x_B\in B,\ x_C\in C,\ x_D\in D,
\end{aligned}
$$

where, for instance, $A=\{u\in\mathbb R^2:\|u-c_A\|_2\le2\}$. Three kinds of symbols appear. The point $x_A$ is a variable, $c_A$ is given data, and $u$ is a dummy point describing the set. The full design vector lives in $\mathbb R^{10}$, and the constraints involve only the 8 coordinates of the connection points.

### Trying a supply point

Once $x_0$ is fixed, each connection point should be the point of its building closest to $x_0$, which is a shortest-distance problem. For a disc with centre $c$ and radius $r$, if $x_0$ lies outside, the closest point is $c+r\,(x_0-c)/\|x_0-c\|$ and the wire has length $\|x_0-c\|-r$. For an axis-aligned box each coordinate of $x_0$ is clipped into its allowed interval.

**Example.** At $x_0=(5,2)^T$ the four wires are

$$
\begin{aligned}
A&: \|(4,-2)\|-2=\sqrt{20}-2\approx2.47, & B&: \|(-4,-3)\|-1=5-1=4,\\
C&: \|(5,2)-(4,-1)\|=\sqrt{10}\approx3.16, & D&: \|(5,2)-(6,2)\|=1,
\end{aligned}
$$

for a total of about $10.63$. The lecture reports that a numerical solver gives $x_0^*=(6,2)^T$, the corner of $D$, with wires $\sqrt{29}-2\approx3.385$, $\sqrt{18}-1\approx3.243$, $\sqrt{13}\approx3.606$ and $0$, totalling about $10.23$. An independent Nelder–Mead search reproduces this value. This establishes that a trial point gives an upper bound on the minimum and that, at the computed optimum, building $D$ needs no wire.

### Weighted version

If one unit of wire for building $k$ costs $w_k>0$, the objective becomes the weighted sum $\sum_k w_k\|x_0-x_k\|_2$ with the same constraints. With $w_k=1$ for all $k$ it is the total length again, and with other weights the problem is a cost optimization.

**Example.** Let $w_A=2$ and $w_B=w_C=w_D=1$. The lecture reports the solver point $x_0^*\approx(4.13,2.56)^T$ with wire lengths $1.444$, $4.450$, $3.561$, $1.954$. Its cost is $2(1.444)+4.450+3.561+1.954\approx12.85$. At the old point $(6,2)^T$ the cost is $2(3.385)+3.243+3.606+0\approx13.62$. This establishes that the move pays off. The supply point shifts toward $A$, shortening the expensive wire from $3.385$ to $1.444$ at the expense of the cheap ones.

## Transportation problem

Sources $S_1,S_2$ produce a good and destinations $D_1,D_2,D_3$ need it. Let $a_i$ be the capacity of $S_i$, $b_j$ the demand of $D_j$, $c_{ij}$ the cost of shipping one unit from $S_i$ to $D_j$, and $x_{ij}$ the amount shipped. The data are $a_i,b_j,c_{ij}$, and the six numbers $x_{ij}$ are the design variables. The problem is

$$
\begin{aligned}
\text{minimize}\quad & \sum_{i}\sum_{j} c_{ij}x_{ij}\\
\text{subject to}\quad & \sum_j x_{ij}\le a_i \ \text{for each } i,\qquad \sum_i x_{ij}\ge b_j \ \text{for each } j,\qquad x_{ij}\ge0.
\end{aligned}
$$

A source cannot send more than its capacity, a destination must receive at least its demand, and shipments are nonnegative. Without the demand constraints, $x_{ij}=0$ would be optimal, the same degeneracy as $A=B$ for the free shortest distance. Summing the constraints shows that feasibility requires $a_1+a_2\ge b_1+b_2+b_3$. When this fails, $S=\emptyset$ and the problem is infeasible. The objective and every constraint are linear in the $x_{ij}$, so this is a linear program. A constraint that holds with equality at a solution is called active.

**Example.** Let $a=(40,45)$, $b=(20,30,25)$ and

$$
c=\begin{pmatrix}4&6&9\\5&3&7\end{pmatrix}.
$$

Total capacity $85$ exceeds total demand $75$, so the problem is feasible. All costs are positive, so shipping more than a demand only adds cost and every destination receives exactly its demand. Ignoring capacities, each destination picks its cheaper source. $D_1$ uses $S_1$ ($4<5$), while $D_2$ and $D_3$ use $S_2$ ($3<6$, $7<9$), at cost $80+90+175=345$. This plan asks $S_2$ for $55>45$ units, so $10$ units must move to $S_1$. Moving a unit of $D_2$ costs $6-3=3$ extra and a unit of $D_3$ costs $9-7=2$ extra, so we move $10$ units of $D_3$,

$$
x^*=\begin{pmatrix}20&0&10\\0&30&15\end{pmatrix},\qquad 4\cdot20+9\cdot10+3\cdot30+7\cdot15=365.
$$

Row sums are $30\le40$ and $45\le45$, and column sums are $20,30,25$. The lecture states that an LP solver returns the same plan, and an independent solver run confirms the optimal value $365$. The exchange argument by hand shows that this plan is the cheapest way of rerouting from the infeasible plan, but on its own it does not prove global optimality. That proof comes from linear programming theory. This establishes the optimal plan and shows that the capacity of $S_2$ is active, while $S_1$ has $10$ units to spare.

**Example.** Three warehouses hold $30,50,20$ units, two shops need $45,40$, and the costs are $c=\begin{pmatrix}5&8\\6&4\\3&7\end{pmatrix}$. The program has $6$ variables and $3+2+6=11$ constraints, and it is feasible because $100\ge85$. The plan with rows $(30,0),(15,40),(0,0)$ asks $S_2$ for $55>50$, so it is infeasible. The plan with rows $(30,0),(0,40),(15,0)$ is feasible with cost $150+160+45=355$. The plan with rows $(25,0),(0,40),(20,0)$ is feasible with cost $125+160+60=345$. It uses the cheapest route to $D_1$, from $S_3$, up to the capacity of $S_3$. This establishes that among the three plans the third is cheapest, and the lecture reports (and a solver confirms) that $345$ is the optimal value.

The next chapter applies this framework to fitting models to data, in [Least Squares Data Fitting](/notes/least-squares/).
