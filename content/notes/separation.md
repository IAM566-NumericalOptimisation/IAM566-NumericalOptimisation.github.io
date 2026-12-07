---
title: Separation and Farkas
code: "5"
order: 7
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/5%20-%20Separation%20and%20Farkas.pdf
---

Two sets that do not meet can often be divided by a flat wall, a hyperplane with one set on each side. This chapter makes that picture precise, uses it to decide whether a vector is a nonnegative combination of given vectors (the Farkas lemma), and applies it to boundary points, to pairs of convex sets and to the separation of two labelled point clouds. Its main tool is the projection theorem from [Convex Sets](/notes/convex-sets/), together with hyperplanes, half spaces and conic hulls from the same chapter. At the end the Farkas lemma explains why the multipliers of an inequality-constrained problem are nonnegative. Vectors are written without the arrows of the lecture PDF.

## Separating hyperplanes

**Definition.** Let $S_1,S_2\subseteq\mathbb R^n$ be nonempty and $H=\{x:a^Tx=b\}$ with $a\neq0$.

1. $H$ separates $S_1$ and $S_2$ if $a^Tx\ge b$ for all $x\in S_1$ and $a^Tx\le b$ for all $x\in S_2$.
2. $H$ strictly separates them if $a^Tx>b$ on $S_1$ and $a^Tx<b$ on $S_2$.
3. $H$ strongly separates them if there is $\epsilon>0$ with $a^Tx\ge b+\epsilon$ on $S_1$ and $a^Tx\le b$ on $S_2$.

Separation allows both sets to touch the wall. Strict separation keeps every point off the wall, although the sets may still approach it. Strong separation, in the lecture's convention, demands a gap of size $\epsilon$ on the side of $S_1$ and allows $S_2$ to touch $H$.

**Example.** The open half planes $S_1=\{x_2>0\}$ and $S_2=\{x_2<0\}$ are strictly separated by $x_2=0$. They are not strongly separated by this line, because for every $\epsilon>0$ the point $(0,\epsilon/2)^T\in S_1$ has $x_2<\epsilon$.

**Counterexample.** Closed, disjoint and convex does not imply strict or strong separation. Let $S_1=\{x:x_1x_2\ge1,\ x_1>0\}$ and $S_2=\{x:x_2\le0\}$. On $S_1$ we have $x_2\ge1/x_1>0$, so the sets are disjoint, and both are closed. $S_2$ is a half space. For convexity of $S_1$, let $x,u\in S_1$ and $z=\lambda x+(1-\lambda)u$. Then $z_1>0$ and, using $x_2\ge1/x_1$ and $u_2\ge1/u_1$,

$$
z_1z_2\ge\lambda^2+(1-\lambda)^2+\lambda(1-\lambda)\Bigl(\frac{x_1}{u_1}+\frac{u_1}{x_1}\Bigr)\ge\lambda^2+(1-\lambda)^2+2\lambda(1-\lambda)=1,
$$

since $t+1/t\ge2$ for $t>0$. Now let $a^Tx=b$ separate them with $S_1$ on the side $\ge b$. The points $(t,0)^T\in S_2$ for all $t\in\mathbb R$ force $a_1=0$, and the points $(0,-s)^T$ with $s\ge0$ force $a_2\ge0$, hence $a_2>0$. Dividing by $a_2$ the line becomes $x_2=b'$. The origin gives $b'\ge0$ and the points $(k,1/k)^T\in S_1$ give $b'\le1/k$ for all $k$, so $b'=0$. The only separating line is $x_2=0$. It touches $S_2$ at the origin, so it is not strict, and $S_1$ approaches it along $(k,1/k)^T$, so it is not strong either.

**Theorem.** Let $S\subseteq\mathbb R^n$ be nonempty, closed and convex, and let $y\notin S$. Then there are $a\neq0$ and $b$ with

$$
a^Ty>b\qquad\text{and}\qquad a^Tx\le b\ \text{ for all }x\in S .
$$

**Proof.** Let $x_0$ be the projection of $y$ onto $S$. It satisfies $(y-x_0)^T(x-x_0)\le0$ for all $x\in S$. Put the wall through $x_0$ with normal towards $y$,

$$
a=y-x_0,\qquad b=a^Tx_0 .
$$

Here $a\neq0$ because $x_0\in S$ and $y\notin S$. The projection test reads $a^Tx\le a^Tx_0=b$ on $S$, and

$$
a^Ty-b=a^T(y-x_0)=\|y-x_0\|^2>0 .
$$

So $\{y\}$ and $S$ are strongly separated with $\epsilon=\|y-x_0\|^2$, and the wall touches $S$ at $x_0$.

**Counterexample.** Closedness is needed. For the open unit disc $S$ and $y=(1,0)^T\notin S$, the points $(1-1/k,0)^T\in S$ converge to $y$. If $a^Tx\le b$ held on $S$, the limit would give $a^Ty\le b$, so the strict inequality on the side of $y$ is impossible. The point $y$ has no closest point in $S$ to put the wall through.

**Example.** For the closed unit disc and $y=(3,4)^T$ the projection is $x_0=(3/5,4/5)^T$. The proof gives $a=(12/5,16/5)^T$ and $b=\tfrac{36}{25}+\tfrac{64}{25}=4$, which after multiplication by $5/4$ is the line $3x_1+4x_2=5$. The point gives $a^Ty=\tfrac{36}5+\tfrac{64}5=20>4$. On the disc, $\|a\|=(144/25+256/25)^{1/2}=4$ and Cauchy-Schwarz gives $a^Tx\le4=b$.

**Example.** This is the lecture's worked example. Let $S=\operatorname{conv}\{(0,0)^T,(2,0)^T,(0,2)^T\}$ and $y=(4,1)^T$.

We claim the corner $x_0=(2,0)^T$ is the projection, with $y-x_0=(2,1)^T$. A point of $S$ is $x=\lambda_1(0,0)^T+\lambda_2(2,0)^T+\lambda_3(0,2)^T$ with $\lambda_i\ge0$ and $\sum\lambda_i=1$. Since the weights add up to $1$, the step $x-x_0$ is the same weighted average of the steps to the corners, and the test value at $x$ is the weighted average of its values at the corners. These are

$$
2(0-2)+1\cdot0=-4,\qquad 2\cdot0+1\cdot0=0,\qquad 2(0-2)+1\cdot(2-0)=-2 .
$$

Hence $(y-x_0)^T(x-x_0)=-4\lambda_1-2\lambda_3\le0$ for all $x\in S$, and $x_0$ is the projection. On a convex hull the test needs to be checked at the generating points only.

The separation theorem then gives $a=(2,1)^T$ and $b=2\cdot2+1\cdot0=4$, the line $2x_1+x_2=4$. For the point, $a^Ty=9>4$. For the set, $a^Tx-4=a^T(x-x_0)=-4\lambda_1-2\lambda_3\le0$. The wall is none of the sides of the triangle. It touches $S$ only at the corner, because it is built from the closest point.

With $S_1=\{y\}$ and $S_2=S$, the corner lies on the wall, so the separation is not strict. It is strong with $\epsilon=9-4=5$, which equals $\|y-x_0\|^2=2^2+1^2$. Moving the wall to the middle of the gap, $2x_1+x_2=13/2$, gives $9>13/2$ and $a^Tx\le4<13/2$, so that line separates both strictly and strongly. This establishes the projection, a separating line, and the distinction between strict and strong separation on one example.

## Cones

**Definition.** A nonempty set $K\subseteq\mathbb R^n$ is a cone if $\lambda x\in K$ for all $x\in K$ and $\lambda\ge0$.

Taking $\lambda=0$ shows $0\in K$, and each point brings its whole ray from the origin. A cone need not be convex. A convex wedge together with one extra ray outside it is a cone, but the segment between a point on the extra ray and a point of the wedge can leave the set.

**Definition.** The cone generated by $a_1,\dots,a_k\in\mathbb R^n$ is their conic hull. With $B$ the matrix whose columns are the $a_i$,

$$
\operatorname{cone}\{a_1,\dots,a_k\}=\Bigl\{\sum_{i=1}^k\lambda_ia_i:\lambda_i\ge0\Bigr\}=\{B\lambda:\lambda\ge0\},
$$

where $\lambda\ge0$ holds entrywise. The lecture uses the letter $B$ here on purpose, because in the Farkas lemma the vectors $a_i$ are the rows of a matrix $A$.

**Proposition.** $\operatorname{cone}\{a_i\}$ is a convex cone.

**Proof.** For $t\ge0$, $t(B\lambda)=B(t\lambda)$ with $t\lambda\ge0$. For $\theta\in[0,1]$, $\theta B\lambda+(1-\theta)B\mu=B[\theta\lambda+(1-\theta)\mu]$, and the bracket is nonnegative.

**Proposition.** A cone generated by finitely many vectors is closed.

The lecture states this without proof, and the proof of the Farkas lemma depends on it. The word finitely matters.

**Counterexample.** Let $D=\{x:(x_1-1)^2+x_2^2\le1\}$, the closed disc of radius $1$ centred at $(1,0)^T$, which touches the origin. Every point of $D$ other than the origin satisfies $2x_1\ge x_1^2+x_2^2>0$, so nonnegative combinations of points of $D$ have $x_1>0$ or are the origin. Conversely, for $(u,v)^T$ with $u>0$ and $t=2u/(u^2+v^2)$, the point $t(u,v)^T$ satisfies $t^2(u^2+v^2)=2tu$ and lies on the edge of $D$. Hence

$$
\operatorname{cone}D=\{x:x_1>0\}\cup\{0\},
$$

which is not closed, since $(1/k,1)^T\to(0,1)^T$. A closed set generated by infinitely many directions can produce a cone that is not closed.

A cone moved to a point $x_0$, $K=x_0+\{B\lambda:\lambda\ge0\}$, is no longer a cone in this sense unless it contains the origin. For $\tilde K=\operatorname{cone}\{(1,0)^T,(0,1)^T\}$ and $x_0=(1,2)^T$, the point $(3,2)^T$ belongs to $x_0+\tilde K$ with $\lambda=(2,0)$, while $(0,2)^T$ and the origin would need $\lambda_1=-1$.

**Example.** Let $a_1=(3,1)^T$, $a_2=(1,1)^T$, $a_3=(1,3)^T$ and $K=\operatorname{cone}\{a_1,a_2,a_3\}$, taken from the lecture's worked examples. Dropping $a_3$, the system $3\lambda_1+\lambda_2=5$, $\lambda_1+\lambda_2=3$ gives $\lambda=(1,2,0)$ for the point $(5,3)^T$. Dropping $a_2$, the system $3\lambda_1+\lambda_3=5$, $\lambda_1+3\lambda_3=3$ gives $9-8\lambda_3=5$, so $\lambda=(3/2,0,1/2)$. A point of a cone can have several weight vectors. Since $a_2=\tfrac14a_1+\tfrac14a_3$, every point of $K$ equals $(\lambda_1+\lambda_2/4)a_1+(\lambda_3+\lambda_2/4)a_3$, so $K=\operatorname{cone}\{a_1,a_3\}$ and only the two edges matter. For $(1,-1)^T$ the edge system $3\lambda_1+\lambda_3=1$, $\lambda_1+3\lambda_3=-1$ has the unique solution $\lambda_1=1/2$, $\lambda_3=-1/2$, so $(1,-1)^T\notin K$. The point $(4,4)^T=a_1+a_3$ is in $K$ but not in $\operatorname{conv}\{a_1,a_2,a_3\}$, because $x_1+x_2$ equals $4,2,4$ at the corners and a weighted average cannot reach $8$.

A yes answer to "is $c$ in the cone" comes with weights that anyone can check. A no answer obtained by solving one system says nothing about the other possible weights when there are more vectors than dimensions. Since the cone is closed and convex, the separation theorem provides a checkable certificate for the no answer. That certificate is the Farkas lemma.

## Farkas lemma

**Lemma.** Let $A\in\mathbb R^{m\times n}$ and $c\in\mathbb R^n$. Exactly one of the following systems has a solution.

1. $Ax\le0$ and $c^Tx>0$ for some $x\in\mathbb R^n$.
2. $A^Ty=c$ and $y\ge0$ for some $y\in\mathbb R^m$.

The vectors $a_1,\dots,a_m\in\mathbb R^n$ are the rows of $A$, written as columns, so $A^T=[a_1\,|\cdots|\,a_m]$. System 1 says $a_i^Tx\le0$ for every $i$ and $c^Tx>0$. Since $A^Ty=\sum_iy_ia_i$, system 2 says that $c$ lies in $\operatorname{cone}\{a_i\}$.

Geometrically, each condition $a_i^Tx\le0$ puts $x$ in the closed half space behind the hyperplane through the origin orthogonal to $a_i$. The intersection $\{x:Ax\le0\}$ is a wedge. If $c=\sum_iy_ia_i$ with $y_i\ge0$, then every $x$ in the wedge has $c^Tx=\sum_iy_ia_i^Tx\le0$, so the whole wedge lies behind the hyperplane orthogonal to $c$. If $c$ is outside the fan of the $a_i$, part of the wedge lies on the side of $c$, and those points make an acute angle with $c$.

**Proof.** Both systems cannot hold. If $y\ge0$, $c=A^Ty$ and $Ax\le0$, then $c^Tx=y^TAx=\sum_iy_i[Ax]_i\le0$, since each term is a nonnegative number times a nonpositive one.

If system 2 has no solution, system 1 has one. Let $S=\{A^Ty:y\ge0\}=\operatorname{cone}\{a_i\}$, which is nonempty, convex and, by the proposition on finitely generated cones, closed. Since system 2 fails, $c\notin S$. The separation theorem gives $p\neq0$ and $\alpha$ with

$$
p^Tx\le\alpha\ \text{ for all }x\in S,\qquad c^Tp>\alpha .
$$

We show that $x=p$ solves system 1. First, $0\in S$, so $0\le\alpha$ and $c^Tp>\alpha\ge0$. Second, every point of $S$ is $A^Ty$ with $y\ge0$, so

$$
y^TAp=p^TA^Ty\le\alpha\qquad\text{for all }y\ge0 .
$$

Suppose $[Ap]_i>0$ for some $i$. Taking $y=\beta e_i$ with $\beta=(|\alpha|+1)/[Ap]_i>0$ gives $y^TAp=|\alpha|+1>\alpha$, a contradiction. Hence $Ap\le0$. Geometrically, $A^T(\beta e_i)=\beta a_i$ walks out along $a_i$ inside the cone. If $a_i$ leaned towards the side of $p$, this walk would eventually cross the wall.

**Remark.** With the choice from the separation proof, $p=c-x_0$ where $x_0$ is the projection of $c$ onto $S$, and $\alpha=p^Tx_0$. Since $S$ is a cone, $x=0$ and $x=2x_0$ belong to $S$, and the projection test gives $-p^Tx_0\le0$ and $p^Tx_0\le0$. So $\alpha=0$ and the wall passes through the origin. The vector $p$ satisfies $c^Tp>0$, which says that the angle between $p$ and $c$ is acute, and in general $p$ is not parallel to $c$.

**Example.** This worked example from the lecture runs both alternatives. Let the rows of $A$ be $a_1=(2,1)^T$, $a_2=(-1,1)^T$, $a_3=(1,1)^T$, so system 2 reads

$$
2y_1-y_2+y_3=c_1,\qquad y_1+y_2+y_3=c_2 .
$$

Here $a_3=\tfrac23a_1+\tfrac13a_2$, since $\tfrac23(2,1)^T+\tfrac13(-1,1)^T=(1,1)^T$, so $a_3$ lies inside the fan and the edges are $a_1$ and $a_2$. The wedge $\{Ax\le0\}$ has the edge directions $(1,-2)^T$, orthogonal to $a_1$, and $(-1,-1)^T$, orthogonal to $a_2$.

For $c=(1,2)^T$ we try the edges, $y_3=0$. Since $a_1+a_2=(1,2)^T$, $y=(1,1,0)$ solves system 2, and by the lemma system 1 has no solution.

For $c=(3,0)^T$ the edges give $2y_1-y_2=3$ and $y_1+y_2=0$, so $y_1=1$ and $y_2=-1$. This alone does not settle the question, because other weights with $y_3>0$ exist. The negative weight on $a_2$ indicates that $c$ lies past the edge $a_1$, so we try the wedge edge orthogonal to $a_1$ on the side where $a_2^Tx<0$, namely $x=(1,-2)^T$. Then

$$
a_1^Tx=0,\qquad a_2^Tx=-3,\qquad a_3^Tx=-1,\qquad c^Tx=3>0 .
$$

So system 1 holds and, by the lemma, no $y\ge0$ exists. A direct check confirms it. With $y_3=t\ge0$ the equations give $y_1=1-2t/3$ and $y_2=-1-t/3<0$ for every $t$. This establishes membership of $(1,2)^T$ in the cone through explicit weights and non-membership of $(3,0)^T$ through a single vector $x$ that anyone can verify in four lines.

[[FarkasAlternatives]]

**Lemma.** (Alternative form.) Let $B\in\mathbb R^{n\times m}$ and $d\in\mathbb R^n$. The system $By=d$, $y\ge0$ has a solution if and only if every $x$ with $B^Tx\le0$ satisfies $d^Tx\le0$.

**Proof.** Take $A=B^T$ and $c=d$. The first statement is system 2. The implication says that no $x$ has $Ax\le0$ and $c^Tx>0$, which is the failure of system 1.

The rows of $B^T$ are constraints, and a new inequality $d^Tx\le0$ follows from them exactly when it is a nonnegative combination of them. For instance, from $x_1+5x_2\le0$ and $-x_1+2x_2\le0$ it follows that $-x_1+9x_2\le0$, since $1\cdot(1,5)+2\cdot(-1,2)=(-1,9)$.

**Lemma.** (First version.) Let $A\in\mathbb R^{m\times n}$ and $b\in\mathbb R^m$. Exactly one of the following has a solution.

1. $Ax=b$ and $x\ge0$ for some $x\in\mathbb R^n$.
2. $y^TA\ge0^T$ and $y^Tb<0$ for some $y\in\mathbb R^m$.

**Proof.** Apply the alternative form with $B=A$ and $d=b$. System 1 fails exactly when some $z$ has $A^Tz\le0$ and $b^Tz>0$, and $y=-z$ turns this into $A^Ty\ge0$, $b^Ty<0$.

In this version the generators of the cone are the columns of $A$, because $Ax$ combines the columns with weights $x_j$. System 2 gives a hyperplane through the origin with normal $y$ that has all columns on one side and $b$ on the other.

### Why the multipliers are nonnegative

**Remark.** Let $x^*$ be a local minimizer of $f\in C^1$ subject to $a_i^Tx\le b_i$, and let the rows of $A$ be the constraints active at $x^*$, those with $a_i^Tx^*=b_i$. A direction $p$ with $Ap\le0$ keeps every active constraint satisfied, since $a_i^T(x^*+\alpha p)=b_i+\alpha a_i^Tp\le b_i$, and the inactive constraints have slack for small $\alpha>0$. If moreover $\nabla f(x^*)^Tp<0$, then $p$ would be a feasible descent direction, which cannot exist at a local minimizer. So the system $Ap\le0$, $-\nabla f(x^*)^Tp>0$ has no solution. This is system 1 with $c=-\nabla f(x^*)$, and the Farkas lemma yields

$$
-\nabla f(x^*)=\sum_iy_ia_i,\qquad y_i\ge0 .
$$

These $y_i$ are the Lagrange multipliers of the active constraints, and the lemma forces their sign. The conclusion is a necessary condition. It does not by itself show that a point satisfying it is a minimizer.

## Supporting hyperplanes

A boundary point $x_0$ of $S$, written $x_0\in\partial S$, is a point such that every ball around it contains points of $S$ and points outside $S$. It need not belong to $S$.

**Definition.** Let $S\subseteq\mathbb R^n$ be nonempty and $x_0\in\partial S$. The hyperplane $H=\{x:a^T(x-x_0)=0\}$ with $a\neq0$ supports $S$ at $x_0$ if $S\subseteq H^+$ or $S\subseteq H^-$, where $H^\pm=\{x:\pm a^T(x-x_0)\ge0\}$.

Flipping the sign of $a$ swaps the two half spaces, so we may always ask for $S\subseteq H^-$.

**Example.** For the closed unit disc and $x_0=a=(3/5,4/5)^T$, which lies on the circle, Cauchy-Schwarz gives $a^T(x-x_0)=x_0^Tx-1\le0$ for every $x$ in the disc. Multiplying out gives $3x_1+4x_2=5$, the same line that separated $(3,4)^T$ from the disc.

**Theorem.** Let $S\subseteq\mathbb R^n$ be nonempty and convex, and let $x_0\in\partial S$. Then some hyperplane supports $S$ at $x_0$.

The lecture states this without proof. Note that $S$ need not be closed and $x_0$ need not belong to $S$.

**Proof idea.** This sketch is not from the lecture. For convex $S$ the closure $\bar S$ is convex and $x_0$ is also a boundary point of $\bar S$, so there are points $y_k\notin\bar S$ with $y_k\to x_0$. The separation theorem gives unit vectors $a_k$ with $a_k^Tx\le a_k^Ty_k$ for all $x\in\bar S$. A subsequence of the $a_k$ converges to a unit vector $a$, and passing to the limit gives $a^Tx\le a^Tx_0$ for all $x\in S$.

**Example.** This worked example from the lecture takes the square $S=\{x:|x_1|\le1,\ |x_2|\le1\}$, the convex hull of its four corners. As in the projection example, $a^T(x-x_0)$ at a point of the hull is the weighted average of its values at the corners, so only the corners need checking.

At $x_0=(1,1/2)^T$ on the right side, the steps to the corners $(1,1)^T,(1,-1)^T,(-1,1)^T,(-1,-1)^T$ are $(0,1/2)^T$, $(0,-3/2)^T$, $(-2,1/2)^T$, $(-2,-3/2)^T$. The conditions $a^T(\text{step})\le0$ read

$$
\tfrac12a_2\le0,\qquad -\tfrac32a_2\le0,\qquad -2a_1+\tfrac12a_2\le0,\qquad -2a_1-\tfrac32a_2\le0 .
$$

The first two give $a_2=0$, the last two then give $a_1\ge0$, and $a\neq0$ makes $a_1>0$. The only supporting line is $x_1=1$, the side itself.

At the corner $x_0=(1,1)^T$, the steps $(0,-2)^T$, $(-2,0)^T$, $(-2,-2)^T$ give $a_2\ge0$, $a_1\ge0$, and a third condition implied by these. Every nonzero $a\ge0$ works, for instance $x_1=1$, $x_2=1$ or $2x_1+x_2=3$. The normals themselves fill the cone between $(1,0)^T$ and $(0,1)^T$. This establishes that a supporting hyperplane is unique at a point of a flat side and not unique at a corner.

**Counterexample.** Without convexity a boundary point can lack a supporting hyperplane. Let $T$ be the square with the points having $x_1>0$ and $x_2>0$ removed, an L shape. The origin is a boundary point, since every ball around it contains $0\in T$ and points of the removed quadrant. The points $(\pm1,0)^T$ and $(0,\pm1)^T$ lie in $T$, so $a^Tx\le0$ on $T$ would force $a_1\le0$, $-a_1\le0$, $a_2\le0$, $-a_2\le0$, that is $a=0$. The sign flip does not help.

**Remark.** For a function $f$ the epigraph $\{(x,y):y\ge f(x)\}$ is convex when $f$ is convex, so a convex function has a supporting hyperplane at every point of its graph. At a smooth point it is the tangent, at a kink there are many, and for a differentiable convex $f$ on $\mathbb R^n$ a horizontal supporting hyperplane at $x^*$ means $\nabla f(x^*)=0$. This picture returns in [Convex Functions](/notes/convex-functions/).

## Separating two convex sets

**Theorem.** Let $S_1,S_2\subseteq\mathbb R^n$ be nonempty, disjoint and convex. Then some hyperplane separates $S_1$ and $S_2$.

The lecture states it as a corollary, since it combines the point-set separation with the supporting hyperplane theorem.

**Proof.** Consider $C=S_1-S_2=\{x_1-x_2:x_1\in S_1,\ x_2\in S_2\}$.

$C$ is convex. For $y=y_1-y_2$ and $z=z_1-z_2$ in $C$,

$$
\lambda y+(1-\lambda)z=\bigl[\lambda y_1+(1-\lambda)z_1\bigr]-\bigl[\lambda y_2+(1-\lambda)z_2\bigr],
$$

a point of $S_1$ minus a point of $S_2$. Alternatively, $C=S_1+(-1)S_2$ is a sum of convex sets.

$0\notin C$, since $x_1-x_2=0$ would give a common point.

A wall between $0$ and $C$. Let $\bar C$ be the closure of $C$, which is closed and convex. If $0\notin\bar C$, the point-set theorem with $y=0$ gives $a\neq0$ and $\beta$ with $a^Tz\le\beta<a^T0=0$ on $\bar C$. If $0\in\bar C$, then $0$ is a boundary point of $C$, since every ball around it meets $C$ and contains $0\notin C$, and the supporting hyperplane theorem gives $a\neq0$ with $a^Tz\le0$ on $C$. The second case occurs for the sets of the counterexample at the start of the chapter, where $C=\{z:z_2>0\}$ has the origin on its edge.

In both cases $a^T(x_1-x_2)\le0$, so $a^Tx_1\le a^Tx_2$ for all $x_1\in S_1$, $x_2\in S_2$. Let $b=\sup_{x_1\in S_1}a^Tx_1$, finite because every $a^Tx_2$ is an upper bound. Then $a^Tx_1\le b\le a^Tx_2$, and replacing $(a,b)$ by $(-a,-b)$ puts $S_1$ on the $\ge$ side.

**Example.** In $\mathbb R$, $S_1=\{1,2,3\}$ and $S_2=\{4,5\}$ give $C=\{-4,-3,-2,-1\}$, which is not convex. For the convex sets $S_1=[1,3]$ and $S_2=[4,5]$ the difference is $C=[-4,-1]$, and every point $b\in[3,4]$ separates them. The proof with $a=1$ picks $b=\sup S_1=3$. For finite clouds of points we pass to their convex hulls, and if the hulls are disjoint the theorem separates them.

### Support vector machines

A plane that separates two labelled clouds lets a new point be classified by the side on which it falls. When the hulls are disjoint, many such planes exist, and the lecture picks the widest street. Two parallel planes $a^Tx=b+1$ and $a^Tx=b-1$ bound the street, with no data point strictly between them and one cloud on each side, and the middle plane $a^Tx=b$ separates. Scaling $a$ and $b$ brings any pair of parallel planes to these right-hand sides. Walking from $x$ on the lower plane along $a$, the point $x+ta$ reaches the upper plane when $t\|a\|^2=2$, so the width is

$$
t\|a\|=\frac2{\|a\|}.
$$

Data points on the outer planes are the support vectors. Each outer plane supports the convex hull of its cloud. Maximizing $2/\|a\|$ over all admissible $(a,b)$ is an optimization problem.

**Example.** This worked example from the lecture uses $S_1=\{(0,0)^T,(1,0)^T,(0,1)^T\}$ and $S_2=\{(3,2)^T,(2,3)^T,(3,3)^T\}$, with $C=\operatorname{conv}S_1-\operatorname{conv}S_2$.

For $z=u-v$ with $u\in\operatorname{conv}S_1$ and $v\in\operatorname{conv}S_2$, the sum $x_1+x_2$ is at most $1$ on $\operatorname{conv}S_1$ and at least $5$ on $\operatorname{conv}S_2$, so $z_1+z_2\le-4$. Similarly $z_1\ge0-3$ and $z_2\ge0-3$. The triangle $\{z_1\ge-3,\ z_2\ge-3,\ z_1+z_2\le-4\}$ has corners $(-3,-3)^T$, $(-1,-3)^T$, $(-3,-1)^T$, which are the differences $(0,0)^T-(3,3)^T$, $(1,0)^T-(2,3)^T$ and $(0,1)^T-(3,2)^T$. Since $C$ is convex and contains these corners, $C$ equals the triangle, and $0\notin C$ because $0+0>-4$.

The candidate $x_0=(-2,-2)^T=(1,0)^T-(3,2)^T$ passes the projection test for $y=0$, because

$$
(0-x_0)^T(z-x_0)=2(z_1+2)+2(z_2+2)=2(z_1+z_2)+8\le0 .
$$

The theorem gives $a=0-x_0=(2,2)^T$ and $\beta=a^Tx_0=-8$, so $a^Tu\le a^Tv-8$. The largest value of $a^Tu$ on $\operatorname{conv}S_1$ is $2$, attained at $(1,0)^T$, so $a^Tv\ge10$ on $\operatorname{conv}S_2$, and $x_1+x_2=1$ separates the hulls. Any line $x_1+x_2=b'$ with $1\le b'\le5$ does too.

The street between $x_1+x_2=1$ and $x_1+x_2=5$ has $a=t(1,1)^T$ with $t=b-1$ and $5t=b+1$, so $t=1/2$, $b=3/2$, and the middle line is $x_1+x_2=3$. Its width is $2/\|a\|=2/(1/\sqrt2)=2\sqrt2\approx2.83$, which equals $\|x_0\|$, the distance of $C$ from the origin. The support vectors are $(1,0)^T$, $(0,1)^T$, $(3,2)^T$, $(2,3)^T$. The street between $x_1=1$ and $x_1=2$ has $a=(2,0)^T$, $b=3$ and width $1$, so the first street is the wider of the two. This establishes a separating line from the projection of the origin onto $C$ and a street whose width equals the distance between the hulls.

**Remark.** No admissible street can be wider than the distance between the hulls. If $a^Tu\le b-1$ on $\operatorname{conv}S_1$ and $a^Tv\ge b+1$ on $\operatorname{conv}S_2$, then $2\le a^T(v-u)\le\|a\|\,\|v-u\|$, so $\|v-u\|\ge2/\|a\|$ for all such $u,v$. In the example the distance is $2\sqrt2$, so the street $x_1+x_2=3$ is the widest possible. The lecture compares two streets only, and this bound is an addition.

The next chapter, [Convex Functions](/notes/convex-functions/), uses the supporting hyperplane picture for epigraphs to turn local first-order information into global statements.
