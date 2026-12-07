---
title: Convex Sets
code: "4"
order: 6
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/4%20-%20Convex%20Sets.pdf
---

An iterative method walks from a feasible point $x$ along $x+\alpha p$ and has to know whether it is still feasible. This chapter identifies the sets in which a straight walk between two feasible points never leaves the set, describes the smallest such set around an arbitrary one, and answers a second question that every constrained method meets. Which feasible point is closest to a point that has left the set? The chapter uses subspaces, null spaces and the Euclidean inner product from [Linear Algebra](/notes/linear-algebra/), the Weierstrass theorem from [Calculus](/notes/calculus/), and gradients and descent directions from [Level Curves and Descent](/notes/level-curves/). The lecture PDF writes vectors with arrows, $\vec x$. Here they are written plainly as $x$.

## Affine sets

Let $x_1,x_2\in\mathbb R^n$ be distinct. The line through them and the segment between them are

$$
\ell=\{\lambda x_1+(1-\lambda)x_2:\lambda\in\mathbb R\},\qquad
\ell_s=\{\lambda x_1+(1-\lambda)x_2:\lambda\in[0,1]\}.
$$

In both sets the two coefficients add up to $1$. Writing the point as $x_2+\lambda(x_1-x_2)$ shows where it sits. We stand on $x_2$ and walk the fraction $\lambda$ of the way towards $x_1$. The value $\lambda=0$ gives $x_2$, $\lambda=1$ gives $x_1$, values in $(0,1)$ stay between them, and $\lambda>1$ or $\lambda<0$ walk past one of the endpoints.

**Example.** Take $x_1=(1,0)^T$ and $x_2=(0,1)^T$. Then $\lambda x_1+(1-\lambda)x_2=(\lambda,1-\lambda)^T$, so $\lambda=-2,-1,0,1,2$ give $(-2,3)^T$, $(-1,2)^T$, $(0,1)^T$, $(1,0)^T$, $(2,-1)^T$. The two components always add up to $1$, so the line is $\{x\in\mathbb R^2:x_1+x_2=1\}$. Its point closest to the origin minimizes $\lambda^2+(1-\lambda)^2=2\lambda^2-2\lambda+1$. The derivative $4\lambda-2$ vanishes at $\lambda=1/2$, the point $(1/2,1/2)^T$, at distance $(1/4+1/4)^{1/2}=1/\sqrt2\approx0.71$. The unit vectors are at distance $1$, but the line between them comes closer to the origin.

**Definition.** A set $X\subseteq\mathbb R^n$ is affine if $\lambda x_1+(1-\lambda)x_2\in X$ for all $x_1,x_2\in X$ and every $\lambda\in\mathbb R$. A point $\sum_{i=1}^k\lambda_ix_i$ with $\sum_{i=1}^k\lambda_i=1$ is an affine combination of $x_1,\dots,x_k$.

An affine set contains the whole line through any two of its points. Lines, planes and $\mathbb R^n$ are affine. A disc is not, since the line through two of its points runs out of it.

**Proposition.** If $X$ is affine, every affine combination of points of $X$ belongs to $X$.

**Proof.** The step from two points to three shows the induction step from $k$ to $k+1$. Let $x_1,x_2,x_3\in X$ and $\lambda_1+\lambda_2+\lambda_3=1$. The three numbers $\lambda_1+\lambda_2$, $\lambda_1+\lambda_3$, $\lambda_2+\lambda_3$ add up to $2$, so one of them is nonzero, and after renaming we may assume $\lambda_1+\lambda_2\neq0$. Then

$$
\lambda_1x_1+\lambda_2x_2+\lambda_3x_3=(\lambda_1+\lambda_2)\,z+\lambda_3x_3,\qquad
z=\frac{\lambda_1}{\lambda_1+\lambda_2}x_1+\frac{\lambda_2}{\lambda_1+\lambda_2}x_2 .
$$

The coefficients of $z$ add up to $1$, so $z\in X$. The outer coefficients add up to $\lambda_1+\lambda_2+\lambda_3=1$, so the point lies on the line through $z$ and $x_3$, which is again in $X$.

**Example.** For $A\in\mathbb R^{m\times n}$ and $b\in\mathbb R^m$ the solution set $X=\{x:Ax=b\}$ is affine. If $Ax_1=Ax_2=b$, then $A(\lambda x_1+(1-\lambda)x_2)=\lambda b+(1-\lambda)b=b$. The coefficient sum $1$ is exactly what returns $b$. With weights $\lambda,\mu$ of arbitrary sum we would get $(\lambda+\mu)b$.

**Theorem.** Let $X$ be affine and $x_0\in X$. Then $S=X-x_0=\{x-x_0:x\in X\}$ is a subspace and $X=x_0+S$.

**Proof.** Let $y_1=x_1-x_0$ and $y_2=x_2-x_0$ be in $S$ and let $\alpha,\beta\in\mathbb R$. Then

$$
x_0+\alpha y_1+\beta y_2=\alpha x_1+\beta x_2+(1-\alpha-\beta)x_0 .
$$

The coefficients add up to $1$, so by the proposition this point is in $X$, and $\alpha y_1+\beta y_2\in S$.

The subspace $S$ does not depend on the choice of $x_0\in X$, and the dimension of $X$ is defined as the dimension of $S$. For $X=\{Ax=b\}$ the subspace is the null space $N(A)$, which recovers the description "particular solution plus null space" from linear algebra.

**Example.** For $X=\{x\in\mathbb R^3:x_1+x_2+x_3=2,\ x_1-x_2=0\}$ the second equation gives $x_2=x_1$ and the first then gives $x_3=2-2x_1$. With $x_1=t$ every solution is $(0,0,2)^T+t(1,1,-2)^T$, so $X=(0,0,2)^T+\operatorname{span}\{(1,1,-2)^T\}$. The direction satisfies $1+1-2=0$ and $1-1+0=0$, so it spans the null space of the coefficient matrix. The set $X$ is a line in $\mathbb R^3$ that misses the origin.

**Definition.** The affine hull $\operatorname{aff}X$ of $X\subseteq\mathbb R^n$ is the set of all affine combinations of points of $X$. It is the smallest affine set containing $X$.

For finitely many points we substitute $\lambda_1=1-\lambda_2-\dots-\lambda_k$ and obtain

$$
\operatorname{aff}\{x_1,\dots,x_k\}=x_1+\operatorname{span}\{x_2-x_1,\dots,x_k-x_1\}.
$$

So the affine hull of $k$ points has dimension at most $k-1$, with equality exactly when the differences $x_i-x_1$ are linearly independent. Points count as points, and only their differences count as directions.

**Example.** In the lecture's worked example the points are called $x_1,x_2,x_3$. Here they are $v_1=(1,1,0)^T$, $v_2=(2,0,1)^T$, $v_3=(0,1,1)^T$, so that $x_1,x_2,x_3$ remain free for coordinates. Let $X=\operatorname{aff}\{v_1,v_2,v_3\}$.

The differences are $v_2-v_1=(1,-1,1)^T$ and $v_3-v_1=(-1,0,1)^T$. Neither is a multiple of the other, so

$$
X=(1,1,0)^T+\operatorname{span}\{(1,-1,1)^T,(-1,0,1)^T\}
$$

is a plane. A normal $a$ must be orthogonal to both differences, so $a_1-a_2+a_3=0$ and $-a_1+a_3=0$. The second equation gives $a_3=a_1$, then the first gives $a_2=2a_1$, and $a_1=1$ yields $a=(1,2,1)^T$. With $b=a^Tv_1=3$ we get

$$
X=\{x\in\mathbb R^3:x_1+2x_2+x_3=3\}.
$$

The other points check, $2+0+1=3$ and $0+2+1=3$. The point $q=(1,0,2)^T$ satisfies $1+0+2=3$, so $q\in X$. Writing $q=\lambda_1v_1+\lambda_2v_2+\lambda_3v_3$ componentwise gives $\lambda_1+2\lambda_2=1$, $\lambda_1+\lambda_3=0$, $\lambda_2+\lambda_3=2$. Substituting $\lambda_3=-\lambda_1$ and $\lambda_2=2+\lambda_1$ into the first equation gives $3\lambda_1=-3$. Hence $\lambda=(-1,1,1)$, whose sum is $1$, and indeed $-v_1+v_2+v_3=(1,0,2)^T$. This establishes that $q$ lies in the plane of the three points and is an affine combination of them with one negative weight, which places it outside their triangle.

## Convexity

An affine set asks for the whole line through two points. Walking from one feasible point to another needs only the segment.

**Definition.** A set $C\subseteq\mathbb R^n$ is convex if $\lambda x_1+(1-\lambda)x_2\in C$ for all $x_1,x_2\in C$ and all $\lambda\in[0,1]$.

Every point of a convex set sees every other point along a straight path inside the set. One segment that leaves the set is enough to destroy convexity. The empty set, single points and $\mathbb R^n$ are convex, and so is every segment.

**Example.** Let $\|\cdot\|$ be any norm, $x_0\in\mathbb R^n$ and $r>0$. The closed ball $\{x:\|x-x_0\|\le r\}$ is convex. For $x_1,x_2$ in the ball and $\lambda\in[0,1]$,

$$
\|\lambda x_1+(1-\lambda)x_2-x_0\|=\|\lambda(x_1-x_0)+(1-\lambda)(x_2-x_0)\|\le\lambda r+(1-\lambda)r=r,
$$

where the factors leave the norm unchanged because they are nonnegative. Strict inequalities give the open ball. The proof uses only the triangle inequality, which is why the $p$-norm balls are convex for $p\ge1$, while the set $\{x:(|x_1|^{1/2}+|x_2|^{1/2})^2\le1\}$ bends inwards and is not convex.

The affine test asks for all $\lambda\in\mathbb R$ and the convex test only for $\lambda\in[0,1]$. A set that passes the stronger test passes the weaker one, so every affine set is convex. A segment is convex and not affine. Among subsets of $\mathbb R^n$ the affine sets form the smaller family, while for one fixed set $S$ the affine hull is the larger hull. These two statements compare different things and do not conflict.

**Example.** The circle $K=\{x\in\mathbb R^2:x_1^2+x_2^2=1\}$ is not convex. The points $(1,0)^T$ and $(-1,0)^T$ lie on $K$, and their midpoint $0$ does not. The closed disc $x_1^2+x_2^2\le1$ is convex, as a ball of the Euclidean norm.

**Theorem.** Let $\{C_i\}_{i\in I}$ be any family of convex sets, finite or infinite. Then $\bigcap_{i\in I}C_i$ is convex. If $C_1,C_2$ are convex and $\alpha\in\mathbb R$, then $C_1+C_2=\{x+y:x\in C_1,\ y\in C_2\}$ and $\alpha C_1=\{\alpha x:x\in C_1\}$ are convex.

**Proof.** If $x_1,x_2$ lie in every $C_i$, then each convex combination lies in every $C_i$, hence in the intersection. For the sum, let $z_j=x_j+y_j$ with $x_j\in C_1$, $y_j\in C_2$. Grouping terms gives

$$
\lambda z_1+(1-\lambda)z_2=\bigl[\lambda x_1+(1-\lambda)x_2\bigr]+\bigl[\lambda y_1+(1-\lambda)y_2\bigr],
$$

a point of $C_1$ plus a point of $C_2$. For the multiple, $\lambda\alpha x_1+(1-\lambda)\alpha x_2=\alpha[\lambda x_1+(1-\lambda)x_2]$ with the bracket in $C_1$.

**Counterexample.** Unions do not preserve convexity. The two coordinate axes of $\mathbb R^2$ are convex, but the midpoint $(1/2,1/2)^T$ of $(1,0)^T$ and $(0,1)^T$ lies on neither axis.

**Example.** Let $C=\{x\in\mathbb R^2:x_2\ge|x_1|\}$, the wedge above the lines $x_2=\pm x_1$. For $x,y\in C$ and $\lambda\in[0,1]$,

$$
\lambda x_2+(1-\lambda)y_2\ge\lambda|x_1|+(1-\lambda)|y_1|\ge|\lambda x_1+(1-\lambda)y_1|,
$$

so $C$ is convex. With $x=(0,1)^T$, $y=0$ and $\lambda=-1$ we get $(0,-1)^T\notin C$, so $C$ is not affine. The union $C\cup(-C)$ is not convex, because $(1,1)^T\in C$ and $(1,-1)^T\in-C$ have midpoint $(1,0)^T$, which lies in neither wedge.

## Convex hulls

Most sets are not convex. For such a set we want the smallest convex set around it, which for finitely many points of the plane is the region enclosed by a rubber band stretched around them.

**Definition.** The convex hull of $S\subseteq\mathbb R^n$ is the intersection of all convex sets containing $S$,

[[CombinationExplorer]]

$$
\operatorname{conv}S=\bigcap_{C\supseteq S,\ C\text{ convex}}C .
$$

By the intersection theorem $\operatorname{conv}S$ is convex, and by construction it lies inside every convex set that contains $S$. So it is the smallest convex set containing $S$, and $S$ is convex exactly when $\operatorname{conv}S=S$.

**Definition.** A point $\sum_{i=1}^k\lambda_ix_i$ with $\lambda_i\ge0$ and $\sum_{i=1}^k\lambda_i=1$ is a convex combination of $x_1,\dots,x_k$.

**Proposition.** The convex hull of $S$ is the set of all convex combinations of points of $S$.

**Proof idea.** The bracket argument of the affine proposition, now with nonnegative coefficients, shows that a convex set contains every convex combination of its points. So every convex set containing $S$ contains all these combinations. Conversely, a convex combination of two convex combinations is again one, so the combinations form a convex set containing $S$, which must then be the smallest one. The lecture gives this argument as a sketch.

A convex combination is a weighted average. It always lies among the points and never beyond them. Placing the three hulls side by side shows that they differ only in the conditions on the weights,

$$
\begin{aligned}
\operatorname{aff}S&=\Bigl\{\textstyle\sum_i\lambda_ix_i:\ x_i\in S,\ \sum_i\lambda_i=1\Bigr\},\\
\operatorname{conv}S&=\Bigl\{\textstyle\sum_i\lambda_ix_i:\ x_i\in S,\ \sum_i\lambda_i=1,\ \lambda_i\ge0\Bigr\},\\
\operatorname{cone}S&=\Bigl\{\textstyle\sum_i\lambda_ix_i:\ x_i\in S,\ \lambda_i\ge0\Bigr\}.
\end{aligned}
$$

The last set is the conic hull. The convex hull imposes both conditions and is therefore contained in the other two. For two points $x_1,x_2$ the affine hull is the line through them and the convex hull is the segment between their tips. Drawing the two points as arrows from the origin brings the origin in as a third point, and the filled triangle is then $\operatorname{conv}\{0,x_1,x_2\}$, not $\operatorname{conv}\{x_1,x_2\}$. The conic hull is the unbounded fan between the two arrows. A third arrow inside the fan is a conic combination of $x_1$ and $x_2$, it is affine only if its tip lies on the line through the tips, and convex only if its tip lies on the segment.

**Example.** For the union $S$ of the two coordinate axes of $\mathbb R^2$, every point $(a,b)^T$ is the midpoint of $(2a,0)^T$ and $(0,2b)^T$, so $\operatorname{conv}S=\mathbb R^2$. For the finite set $S=\{(0,0)^T,(4,0)^T,(0,2)^T,(1,1)^T\}$ the hull is the triangle $\{x:x_1\ge0,\ x_2\ge0,\ x_1/4+x_2/2\le1\}$, since $(1,1)^T$ satisfies $1/4+1/2=3/4\le1$. Indeed $(1,1)^T=\tfrac14(0,0)^T+\tfrac14(4,0)^T+\tfrac12(0,2)^T$, with weights read off from $4\lambda_2=1$ and $2\lambda_3=1$.

**Example.** Let $S=\{x\in\mathbb R^2:x_2=x_1^2\}$ be the parabola and $P=\{x:x_2\ge x_1^2\}$. Every $(a,b)^T\in P$ is the midpoint of the parabola points at $a\pm t$ with $t=(b-a^2)^{1/2}$, since

$$
\tfrac12\bigl[(a-t)^2+(a+t)^2\bigr]=a^2+t^2=b .
$$

So $P\subseteq\operatorname{conv}S$. For the reverse inclusion, $P$ is convex because for $(u_1,v_1)^T,(u_2,v_2)^T\in P$

$$
\lambda u_1^2+(1-\lambda)u_2^2-\bigl[\lambda u_1+(1-\lambda)u_2\bigr]^2=\lambda(1-\lambda)(u_1-u_2)^2\ge0,
$$

so the second component of a combination is at least the square of the first. Hence $\operatorname{conv}S=P$. It is not the upper half plane, since $(10,1)^T$ has $1<100$.

**Counterexample.** The convex hull of a closed set need not be closed. Let $C=\{(x,y)^T:y\ge1/(1+x^2)\}$, which is closed and not convex, since the segment from $(-1,1/2)^T$ to $(1,1/2)^T$ passes below the top of the curve at $(0,1)^T$. All of $C$ lies in the convex open half plane $U=\{y>0\}$, so $\operatorname{conv}C\subseteq U$. Conversely, for $(a,b)^T$ with $b>0$ put $s=|a|+b^{-1/2}$. Then $|a\pm s|\ge s-|a|=b^{-1/2}$, so

$$
\frac1{1+(a\pm s)^2}\le\frac1{1+1/b}=\frac b{b+1}<b ,
$$

and both $(a\pm s,b)^T$ lie in $C$. Their midpoint is $(a,b)^T$, so $\operatorname{conv}C=U$. The points $(0,1/k)^T$ lie in $U$ and converge to $(0,0)^T\notin U$.

**Example.** Let $x_1=(2,1)^T$ and $x_2=(1,3)^T$. This worked example from the lecture compares all three hulls on the same two vectors.

The point $p=(3/2,2)^T$ equals $\tfrac12x_1+\tfrac12x_2$, so $p\in\operatorname{conv}\{x_1,x_2\}$.

For $q=(1,1)^T\in\operatorname{conv}\{0,x_1,x_2\}$ we need $\lambda_0,\lambda_1,\lambda_2\ge0$ with sum $1$ and $\lambda_1x_1+\lambda_2x_2=q$, since the origin contributes nothing. The system $2\lambda_1+\lambda_2=1$, $\lambda_1+3\lambda_2=1$ gives, after subtracting the first row from twice the second, $5\lambda_2=1$. So $\lambda_2=1/5$, $\lambda_1=2/5$, and $\lambda_0=1-2/5-1/5=2/5$. All weights are nonnegative, so $q$ lies in the triangle.

For $r=(6,8)^T$ the same elimination applied to $2\lambda_1+\lambda_2=6$, $\lambda_1+3\lambda_2=8$ gives $5\lambda_2=10$, so $\lambda_2=2$ and $\lambda_1=2$. Hence $r=2x_1+2x_2\in\operatorname{cone}\{x_1,x_2\}$, but the triangle would need $\lambda_0=1-4=-3<0$.

For $s=(0,5)^T$ the line through the tips is $x_2+\lambda(x_1-x_2)=(1+\lambda,3-2\lambda)^T$. The first component forces $\lambda=-1$, and then the second is $3+2=5$. So $s\in\operatorname{aff}\{x_1,x_2\}$, but $\lambda=-1\notin[0,1]$ gives $s\notin\operatorname{conv}\{x_1,x_2\}$. This establishes four different memberships for the same two generators. The same point can belong to the cone and not the triangle, or to the line and not the segment.

## Hyperplanes and half spaces

**Definition.** For $a\in\mathbb R^n$ with $a\neq0$ and $b\in\mathbb R$, the set $H=\{x:a^Tx=b\}$ is a hyperplane. Its half spaces are $H^+=\{x:a^Tx\ge b\}$ and $H^-=\{x:a^Tx\le b\}$.

If $x_0\in H$, then $b=a^Tx_0$ and $H=\{x:a^T(x-x_0)=0\}$. Every step inside $H$ is orthogonal to $a$, so $a$ is called the normal of $H$. Any multiple $ca$ with $c\neq0$, together with $cb$, describes the same hyperplane. The half space $H^+$ is the side into which $a$ points.

**Proposition.** The distance from the origin to $H$ is $|b|/\|a\|$, attained at $x=\bigl(b/\|a\|^2\bigr)a$.

**Proof.** The point $ta$ lies on $H$ when $t\|a\|^2=b$, and its norm is $|t|\,\|a\|=|b|/\|a\|$. For any $x\in H$ the Cauchy-Schwarz inequality gives $|b|=|a^Tx|\le\|a\|\,\|x\|$, so no point of $H$ is closer. The absolute value matters because $b$ may be negative and a distance may not.

**Example.** For $H=\{3x_1+4x_2=10\}$ we have $\|a\|=5$, distance $10/5=2$, and closest point $\tfrac{10}{25}(3,4)^T=(6/5,8/5)^T$, which satisfies $18/5+32/5=10$. Dividing by $5$ gives $\tfrac35x_1+\tfrac45x_2=2$, with the unit normal and the distance on the right-hand side.

**Proposition.** Hyperplanes and half spaces are convex. So are $\{x:Ax=b\}$ and $\{x:Ax\le b\}$ for $A\in\mathbb R^{m\times n}$, where $\le$ holds row by row.

**Proof.** For $x_1,x_2\in H^-$ and $\lambda\in[0,1]$, multiplying the two inequalities by the nonnegative numbers $\lambda$ and $1-\lambda$ keeps their direction, so $a^T[\lambda x_1+(1-\lambda)x_2]\le\lambda b+(1-\lambda)b=b$. The cases $H^+$ and $H$ are identical. With rows $a_i^T$ of $A$, the set $\{Ax\le b\}=\bigcap_{i=1}^m\{a_i^Tx\le b_i\}$ is an intersection of half spaces.

**Example.** The triangle with corners $(0,0)^T$, $(4,0)^T$, $(0,2)^T$ lies on the lines $x_1=0$, $x_2=0$, $x_1+2x_2=4$, on the side of each line where the opposite corner lies. So it is $x_1\ge0$, $x_2\ge0$, $x_1+2x_2\le4$, or $Ax\le b$ with rows $(-1,0)$, $(0,-1)$, $(1,2)$ and $b=(0,0,4)^T$.

Half spaces describe descent. Let $f\in C^1$ with $\nabla f(x_0)\neq0$ and $S=\{x:f(x)\le f(x_0)\}$. The gradient is orthogonal to the level curve through $x_0$, so the tangent hyperplane of $S$ at $x_0$ is

$$
H=\{x:\nabla f(x_0)^T(x-x_0)=0\},
$$

and the gradient points out of $S$. A direction $p$ with $\nabla f(x_0)^Tp<0$ points into the open half space on the side of $S$ and decreases $f$ for all sufficiently small $\alpha>0$. A direction with $\nabla f(x_0)^Tp>0$ increases $f$ for small steps. When $\nabla f(x_0)^Tp=0$ the first-order test is silent. The lecture summary phrases the half space as the only way to decrease $f$, which is correct for the two strict cases and needs this qualification on $H$ itself. The half space is a statement about the direction only. A long step can still overshoot, which is why a step length is chosen separately.

**Example.** Let $f(x)=x_1^2+4x_2^2$ and $x_0=(2,1)^T$, so $f(x_0)=8$ and $S$ is the inside of the ellipse $x_1^2+4x_2^2=8$. The gradient $\nabla f(x)=(2x_1,8x_2)^T$ gives $\nabla f(x_0)=(4,8)^T$, so

$$
H:\ 4(x_1-2)+8(x_2-1)=0\iff x_1+2x_2=4 .
$$

For $p_1=(-1,0)^T$, $p_2=(1,-1)^T$, $p_3=(1,0)^T$ the slopes are $-4$, $4-8=-4$ and $4$. So $p_1$ and $p_2$ decrease $f$ for small steps and $p_3$ does not. The direction $p_2$ points away from the centre of the ellipse and still descends, because it crosses $H$ towards $S$. Along $p_1$ we get $f(2-\alpha,1)=(2-\alpha)^2+4=8-4\alpha+\alpha^2$, which is below $8$ exactly for $0<\alpha<4$. This establishes that the sign of $\nabla f(x_0)^Tp$ decides descent for small steps, while the admissible step lengths depend on the function along the whole ray.

**Additional example.** The case $\nabla f(x_0)^Tp=0$ can go either way. For the same $f$ and $x_0$, the tangent direction $p=(2,-1)^T$ has slope $8-8=0$ and $f(2+2\alpha,1-\alpha)=8+8\alpha^2>8$. For $g(x)=x_1-x_2^2$ at the origin, $p=(0,1)^T$ has slope $0$ and $g(0,\alpha)=-\alpha^2<0$.

## Projection onto a closed convex set

Given $y$ and a set $S$, which point of $S$ is closest to $y$? In this section $\|\cdot\|$ is the Euclidean norm, $\|x\|^2=x^Tx$, and $d(y,S)=\inf_{x\in S}\|x-y\|$.

**Theorem.** Let $S\subseteq\mathbb R^n$ be nonempty, closed and convex, and let $y\notin S$. There is a unique $x_0\in S$ with $\|y-x_0\|=d(y,S)$. A point $x_0\in S$ is this minimizer if and only if

$$
(y-x_0)^T(x-x_0)\le0\qquad\text{for all }x\in S .
$$

The point $x_0$ is the projection of $y$ onto $S$. The test says that the angle at $x_0$ between the way back to $y$ and any step into $S$ is at least $90^\circ$. All of $S$ lies in the half space behind the hyperplane through $x_0$ with normal $y-x_0$. For $y\in S$ the same statements hold trivially with $x_0=y$.

**Proof.** There are four parts.

Existence. Let $\delta=d(y,S)$. The complement of $S$ is open, so $\delta>0$. The set $C=S\cap\{x:\|x-y\|\le2\delta\}$ is nonempty by the definition of the infimum, and it is closed and bounded, hence compact. The continuous function $x\mapsto\|x-y\|$ has a minimizer $x_0$ on $C$ by the Weierstrass theorem. Points of $S$ outside $C$ are farther than $2\delta\ge\|x_0-y\|$, so $x_0$ is closest in all of $S$. Convexity was not used. A closed set always has a closest point, but possibly several.

Uniqueness. Let $\hat x\in S$ also satisfy $\|y-\hat x\|=\delta$ and let $m=\tfrac12(x_0+\hat x)$, which lies in $S$ by convexity, so $\|y-m\|\ge\delta$. Expanding $y-m=\tfrac12(y-x_0)+\tfrac12(y-\hat x)$ and using $\|\hat x-x_0\|^2=2\delta^2-2(y-x_0)^T(y-\hat x)$ gives

$$
\|y-m\|^2=\tfrac14\delta^2+\tfrac12(y-x_0)^T(y-\hat x)+\tfrac14\delta^2=\delta^2-\tfrac14\|\hat x-x_0\|^2 .
$$

Together with $\|y-m\|^2\ge\delta^2$ this forces $\hat x=x_0$.

Sufficiency of the test. For $x\in S$, writing $y-x=(y-x_0)+(x_0-x)$ gives

$$
\|y-x\|^2=\|y-x_0\|^2+\|x-x_0\|^2-2(y-x_0)^T(x-x_0)\ge\|y-x_0\|^2 .
$$

Necessity of the test. Let $x_0$ be the closest point, $x\in S$ and $0<\lambda\le1$. The point $x_0+\lambda(x-x_0)$ is in $S$ by convexity, so

$$
\|y-x_0\|^2\le\|y-x_0\|^2-2\lambda(y-x_0)^T(x-x_0)+\lambda^2\|x-x_0\|^2 .
$$

Cancelling and dividing by $2\lambda>0$ gives $(y-x_0)^T(x-x_0)\le\tfrac\lambda2\|x-x_0\|^2$ for every $\lambda\in(0,1]$, and $\lambda\to0$ gives the test. If the angle at $x_0$ were acute for some $x$, a short walk towards $x$ would bring us closer to $y$.

**Counterexample.** Convexity cannot be dropped from uniqueness. For the unit circle $S=\{x\in\mathbb R^2:\|x\|=1\}$ and $y=0$, every point of $S$ is at distance $1$, so every point is a closest point. The set is nonempty and closed but not convex.

**Example.** For the closed unit ball $S$ and $\|y\|>1$ the projection is $x_0=y/\|y\|$. Indeed $y-x_0=(1-1/\|y\|)y$ and $y^Tx_0=\|y\|$, so for $x\in S$

$$
(y-x_0)^T(x-x_0)=\Bigl(1-\frac1{\|y\|}\Bigr)\bigl(y^Tx-\|y\|\bigr)\le0,
$$

because the first factor is positive and $y^Tx\le\|y\|\,\|x\|\le\|y\|$. For $y=(3,4)^T$ this gives $x_0=(3/5,4/5)^T$ and $d(y,S)=5-1=4$.

**Example.** For a half space $H^-=\{x:a^Tx\le b\}$ and $a^Ty>b$, walking back along the normal gives

$$
x_0=y-\frac{a^Ty-b}{\|a\|^2}\,a,\qquad d(y,H^-)=\frac{a^Ty-b}{\|a\|}.
$$

With $t=(a^Ty-b)/\|a\|^2>0$ we have $y-x_0=ta$ and $a^Tx_0=b$, so the test reads $t(a^Tx-b)\le0$ for $x\in H^-$. For $y=(2,3)^T$ and $x_1+x_2\le1$ we get $t=(5-1)/2=2$, $x_0=(0,1)^T$ and distance $2\sqrt2\approx2.83$.

**Example.** The box $S=[0,2]\times[0,1]$ is an intersection of four half spaces, so the theorem applies. The natural guess clips each component into its interval, and the test confirms or refutes the guess.

For $y=(3,-1)^T$ clipping gives $x_0=(2,0)^T$ and $y-x_0=(1,-1)^T$. For $x\in S$ the test value is $(x_1-2)-x_2$, and both terms are nonpositive because $x_1\le2$ and $x_2\ge0$. So the projection is the corner $(2,0)^T$, at distance $\sqrt2\approx1.41$.

For $y=(1,3)^T$ clipping gives $x_0=(1,1)^T$, with test value $2(x_2-1)\le0$. The projection lies straight below $y$ on the top side, at distance $2$.

The point $z=(2,1/2)^T$ is not the projection of $y=(3,-1)^T$. A single failing $x$ suffices, and the corner $x=(2,0)^T$ gives

$$
(y-z)^T(x-z)=1\cdot0+\Bigl(-\frac32\Bigr)\Bigl(-\frac12\Bigr)=\frac34>0 .
$$

Moving from $z$ towards the corner lowers the squared distance from $1+9/4=13/4$ to $2$. This establishes the projection in two cases and shows how one point of $S$ with an acute angle disqualifies a candidate.

The next chapter, [Separation and Farkas](/notes/separation/), turns the projection test into a separating hyperplane and from it derives the Farkas lemma.
