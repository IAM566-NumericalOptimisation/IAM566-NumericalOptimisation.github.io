---
title: Level Curves and Descent
code: "3"
order: 5
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/3%20-%20Level%20Curves%20and%20Descent.pdf
---

How can we locate a minimizer of a function of several variables when its graph cannot be drawn, and how do we move toward it when the equation $\nabla f=0$ has no formula for its solution? This chapter reads minimizers from level curves, solves the quadratic case completely with linear algebra, introduces descent directions and step sizes as the basic ingredients of every iterative method, builds the quadratic approximation that later becomes Newton's method, and takes a first look at walking inside a feasible set. It uses the general problem and minimizers from [Optimization Problems](/notes/optimization-problems/), the quadratic loss of [Least Squares Data Fitting](/notes/least-squares/), and inner products from [Linear Algebra](/notes/linear-algebra/).

## Level curves

With one variable a minimizer can be read off the graph. The function $-x^2$ has the maximizer $0$ and no minimizer, and $x^3$ has neither. With two variables the graph is a surface, which is hard to draw. Instead we cut the surface at fixed heights and look from above.

**Definition.** The level curve (level set) of $f:\mathbb R^n\to\mathbb R$ at level $c$ is $\{x: f(x)=c\}$.

For $f(x_1,x_2)=x_1^2+x_2^2$ the level set at level $c^2$ is the circle of radius $c$ about the origin. Lower levels give smaller circles, which shrink onto the minimizer $x^*=0$, just as height lines on a map show a valley. Along a level curve $f$ is constant, and crossing the curves it rises or falls. Closed curves shrinking onto a point suggest a minimizer if the levels fall toward the point and a maximizer if they rise. At the centre of such curves $f$ is flat in every direction.

**Definition.** For differentiable $f$ the gradient is $\nabla f(x)=(\partial_{x_1}f,\dots,\partial_{x_n}f)^T$. A point with $\nabla f(x)=0$ is a stationary point.

A stationary point is only a candidate. It can be a minimizer, a maximizer, or neither. For the bowl $\nabla f=(2x_1,2x_2)^T$ vanishes only at the origin.

**Example.** Let $f(x_1,x_2)=x_1e^{-x_1^2-x_2^2}$. By the product rule,

$$
\partial_{x_1}f=(1-2x_1^2)\,e^{-x_1^2-x_2^2},\qquad \partial_{x_2}f=-2x_1x_2\,e^{-x_1^2-x_2^2}.
$$

The exponential never vanishes, so $\nabla f=0$ means $1-2x_1^2=0$ and $x_1x_2=0$. The first equation gives $x_1=\pm(1/2)^{1/2}\approx\pm0.71$, so $x_1\ne0$ and the second gives $x_2=0$. The stationary points are $A=((1/2)^{1/2},0)$ and $B=(-(1/2)^{1/2},0)$, with $f(A)=(1/2)^{1/2}e^{-1/2}\approx0.43$ and $f(B)\approx-0.43$.

The lecture concludes that $B$ is the global minimizer because $f$ is bounded and tends to zero far away. The argument can be completed as follows. Since $|f(x)|\le\|x\|e^{-\|x\|^2}\to0$, there is a radius $R$ with $|f|<0.43$ outside the disc $\|x\|\le R$. On that closed and bounded disc $f$ attains a minimum, which is at most $f(B)<0$, so the minimizer cannot lie on the boundary circle. An interior minimizer is a stationary point, hence $A$ or $B$, and $f(A)>0$ rules out $A$. This establishes that $B$ is the global minimizer and, by the same argument for $-f$, $A$ is the global maximizer.

**Example.** Let $f(x_1,x_2)=x_1^2-2x_1+x_2^2+4x_2$. Completing squares,

$$
f(x_1,x_2)=(x_1-1)^2+(x_2+2)^2-5,
$$

so the level set at level $c$ is the circle $(x_1-1)^2+(x_2+2)^2=c+5$ with centre $(1,-2)$ and radius $(c+5)^{1/2}$. The left side is a sum of squares, so the level set is empty for $c<-5$, and at $c=-5$ it is the single point $(1,-2)$. The gradient $\nabla f=(2x_1-2,\,2x_2+4)^T$ vanishes at the same point. This establishes that $x^*=(1,-2)^T$ is the global minimizer with value $-5$.

## Quadratic functions

Quadratic functions are the one class whose minimizer is found completely by linear algebra, and every later method approximates a general function by one. The running example is

$$
f(x_1,x_2)=4x_1^2+x_2^2-2x_1x_2=\begin{bmatrix}x_1&x_2\end{bmatrix}\begin{bmatrix}4&-1\\-1&1\end{bmatrix}\begin{bmatrix}x_1\\x_2\end{bmatrix},
$$

whose level curves are tilted ellipses. The coefficients of the squares sit on the diagonal and the coefficient of $x_1x_2$ is split equally between the off-diagonal entries. The matrix is not unique, since rows $(4,0)$ and $(-2,1)$ give the same function. Because $x^TAx$ is a scalar it equals its transpose $x^TA^Tx$, hence $x^TAx=x^T\tfrac12(A+A^T)x$. Replacing $A$ by its symmetric part loses nothing.

**Definition.** A quadratic function on $\mathbb R^n$ is $f(x)=\tfrac12x^THx+c^Tx+d$ with $H$ a symmetric $n\times n$ matrix, $c\in\mathbb R^n$ and $d\in\mathbb R$.

The factor $\tfrac12$ makes $H$ twice the symmetric matrix above, so the running example has $H=\begin{bmatrix}8&-2\\-2&2\end{bmatrix}$, $c=0$, $d=0$. In the previous chapter the half sat inside the matrix. In the present form the least squares loss has matrix $X^TX$ and vector $-X^Ty$.

**Definition.** The Hessian $\nabla^2f(x)$ of a twice differentiable $f$ is the matrix with entries $\partial_{x_i}\partial_{x_j}f$. For $f\in C^2$ it is symmetric.

For a quadratic function $\nabla f(x)=Hx+c$ and $\nabla^2f(x)=H$. Stationary points solve the linear system $Hx^*=-c$, so $x^*=-H^{-1}c$ when $H$ is invertible. For the least squares loss this system is $X^TX\alpha=X^Ty$, the normal equations again.

**Definition.** A symmetric matrix $H$ is positive definite if $z^THz>0$ for all $z\ne0$.

**Theorem.** Let $f(x)=\tfrac12x^THx+c^Tx+d$ and let $x^*$ satisfy $Hx^*+c=0$. Then for every $p$,

$$
f(x^*+p)=f(x^*)+\tfrac12p^THp .
$$

If $H$ is positive definite, $x^*$ is the unique global minimizer. If $p^THp<0$ for some $p$, then $x^*$ is not a local minimizer.

**Proof.** Expanding,

$$
f(x^*+p)=f(x^*)+p^T(Hx^*+c)+\tfrac12p^THp=f(x^*)+\tfrac12p^THp .
$$

If $H$ is positive definite every step $p\ne0$ raises $f$, so $x^*$ is the strict global minimizer. If $p^THp<0$, then $f(x^*+tp)<f(x^*)$ for every $t\ne0$, including arbitrarily small $t$.

**Example.** Let $f=4x_1^2+x_2^2-2x_1x_2-6x_1$. The linear part does not change $H$, and

$$
z^THz=8z_1^2-4z_1z_2+2z_2^2=6z_1^2+2(z_1-z_2)^2 ,
$$

which is zero only if $z_1=0$ and $z_1=z_2$, that is $z=0$. So $H$ is positive definite. With $c=(-6,0)^T$ the system $Hx=-c$ reads $8x_1-2x_2=6$, $-2x_1+2x_2=0$, so $x_2=x_1$, $6x_1=6$ and $x^*=(1,1)^T$, with $f(1,1)=4+1-2-6=-3$. This establishes the unique global minimizer and shows that the linear part only moves the centre of the ellipses, while their shape and tilt come from $H$.

Without positive definiteness the stationary point can be anything. For $f=x_1^2-x_2^2$, $z^THz=2z_1^2-2z_2^2$ is positive for $z=(1,0)^T$ and negative for $z=(0,1)^T$. The origin is a saddle point, a stationary point where $f$ rises along one direction and falls along another.

**Counterexample.** Positive entries do not make a matrix positive definite. Let $f(x)=x^TAx$ with $A$ having rows $(1,4)$ and $(0,3)$, so $f=x_1^2+4x_1x_2+3x_2^2$. The symmetric part has rows $(1,2),(2,3)$, and $H$ has rows $(2,4),(4,6)$, all entries positive. Since $\tfrac12z^THz=f(z)$, it suffices to test $f$, and $f(2,-1)=4-8+3=-1<0$ while $f(1,0)=1>0$. So $H$ is not positive definite and the origin is a saddle point. Definiteness must be tested on $z^THz$, for instance by writing it as a sum of squares, never by inspecting the signs of entries.

## Descent directions

For most functions $\nabla f=0$ cannot be solved by hand. Even $e^x+x^2$ leads to $e^x+2x=0$. So we walk. Starting from a guess $x_0$ we repeat

$$
x_{k+1}=x_k+\alpha_kp_k\quad\text{with}\quad f(x_{k+1})<f(x_k),
$$

where $p_k$ is the search direction and $\alpha_k>0$ the step size. Every method of the course has this form and differs only in how it chooses $p_k$ and $\alpha_k$.

The tool for choosing is the chain rule. Let $f\in C^1$ and let $x(t)$ be a differentiable path. Then $F(t)=f(x(t))$ satisfies

$$
F'(t)=\nabla f(x(t))^Tx'(t),
$$

where $x'(t)$ is the velocity, tangent to the path.

**Proposition.** Let $f\in C^1$. At every point of a level set, $\nabla f$ is orthogonal to the tangent vector of every differentiable path that stays in the level set.

**Proof.** If $f(x(t))=c$ for all $t$, then $F'(t)=0$, so $\nabla f(x(t))^Tx'(t)=0$.

**Remark.** When $\nabla f(x)\ne0$ in the plane, the implicit function theorem guarantees that the level set near $x$ is a smooth curve, so "the tangent line" makes sense and equals $\{y:\nabla f(x)^T(y-x)=0\}$. At a stationary point the level set can be a single point or a crossing of curves, and the statement is vacuous or needs care.

Along the straight line $x(\alpha)=x_k+\alpha p$ the velocity is $p$, so the initial slope of $f$ is $\nabla f(x_k)^Tp$.

**Definition.** A vector $p$ is a descent direction of $f$ at $x_k$ if $\nabla f(x_k)^Tp<0$.

[[GradientLevelCurves]]

**Proposition.** If $f\in C^1$ and $p$ is a descent direction at $x_k$, there is $\bar\alpha>0$ with $f(x_k+\alpha p)<f(x_k)$ for all $0<\alpha<\bar\alpha$.

**Proof.** The function $\phi(\alpha)=f(x_k+\alpha p)$ has $\phi'(0)=\nabla f(x_k)^Tp<0$. By the definition of the derivative, $(\phi(\alpha)-\phi(0))/\alpha<0$ for all sufficiently small $\alpha>0$.

The condition is sufficient for local decrease but not necessary.

**Counterexample.** Let $f(x_1,x_2)=-x_1^2$ at $x_k=0$ with $p=(1,0)^T$. Then $\nabla f(0)^Tp=0$, so $p$ is not a descent direction in the sense of the definition, yet $f(\alpha p)=-\alpha^2<0=f(0)$ for every $\alpha\ne0$. The first-order test is blind to second-order decrease.

Writing $\nabla f^Tp=\|\nabla f\|\|p\|\cos\theta$, the product is negative exactly when the angle $\theta$ exceeds $90^\circ$. For fixed Euclidean length of $p$ it is smallest at $\theta=180^\circ$, by the Cauchy–Schwarz inequality. This gives the steepest descent direction

$$
p_k=-\nabla f(x_k).
$$

"Steepest" refers to the Euclidean norm used to fix the length of $p$. It does not mean that $-\nabla f$ points at the minimizer. At $x_k=(1,2)^T$ for the running example $4x_1^2+x_2^2-2x_1x_2$, the vector toward the minimizer $0$ is another descent direction, and it is not $-\nabla f$. Steepest is not the same as best.

A direction says where to go. The step size is chosen by looking at $f$ on the line,

$$
\phi(\alpha)=f(x_k+\alpha p_k),
$$

and the best step size minimizes $\phi$. Finding a good $\alpha_k$ is a line search.

**Proposition.** Let $f\in C^1$. If $\alpha_k>0$ minimizes $\phi$ on $[0,\infty)$, then $\nabla f(x_{k+1})^Tp_k=0$ for $x_{k+1}=x_k+\alpha_kp_k$.

**Proof.** The minimizer $\alpha_k$ is an interior point of $[0,\infty)$ and $\phi$ is differentiable, so $\phi'(\alpha_k)=0$. By the chain rule $\phi'(\alpha_k)=\nabla f(x_{k+1})^Tp_k$.

**Example.** Let $f=4x_1^2+x_2^2-2x_1x_2$ and $x_k=(1,2)^T$, so $f(x_k)=4+4-4=4$ and $\nabla f(x_k)=(8-4,\,-2+4)^T=(4,2)^T$. For candidate directions,

$$
(4,2)\cdot(-1,0)=-4,\qquad (4,2)\cdot(1,-1)=2,\qquad (4,2)\cdot(1,-3)=-2,
$$

so $(-1,0)^T$ and $(1,-3)^T$ are descent directions and $(1,-1)^T$ is not. Along $-\nabla f$ with $\alpha=\tfrac14$ we reach $(0,\tfrac32)^T$ with $f=\tfrac94<4$. With $\alpha=1$ we reach $(-3,0)^T$ with $f=36>4$, having crossed the valley and climbed the other side. A descent direction promises decrease only for small steps.

On the line we are at $(1-4\alpha,\,2-2\alpha)$, and

$$
\begin{aligned}
\phi(\alpha)&=4(1-4\alpha)^2+(2-2\alpha)^2-2(1-4\alpha)(2-2\alpha)\\
&=(4-32\alpha+64\alpha^2)+(4-8\alpha+4\alpha^2)-(4-20\alpha+16\alpha^2)=4-20\alpha+52\alpha^2 .
\end{aligned}
$$

Then $\phi'(\alpha)=-20+104\alpha=0$ gives $\alpha_k=\tfrac5{26}$, $x_{k+1}=(\tfrac3{13},\tfrac{21}{13})^T$, and $\phi(\tfrac5{26})=4-\tfrac{100}{26}+\tfrac{50}{26}=\tfrac{27}{13}\approx2.08$. The initial slope is $\phi'(0)=-20=\nabla f(x_k)^Tp_k=-(16+4)$. The new gradient is $(-\tfrac{18}{13},\tfrac{36}{13})^T$, and its inner product with $p_k=(-4,-2)^T$ is $\tfrac{72}{13}-\tfrac{72}{13}=0$. This establishes the best steepest descent step and confirms the orthogonality proposition. Consecutive exact steepest descent steps turn by $90^\circ$, so the walk zigzags toward the minimizer. Choosing better directions than $-\nabla f$ is the subject of the rest of the course.

**Example.** Let $f=x_1^2+3x_2^2$ and $x_k=(3,1)^T$. Then $\nabla f=(2x_1,6x_2)^T$, $\nabla f(x_k)=(6,6)^T$ and $p_k=(-6,-6)^T$. On the line, $\phi(\alpha)=(3-6\alpha)^2+3(1-6\alpha)^2=12-72\alpha+144\alpha^2$, so $\phi'(\alpha)=-72+288\alpha=0$ gives $\alpha_k=\tfrac14$. The new point is $(\tfrac32,-\tfrac12)^T$ with $f=\tfrac94+\tfrac34=3$, and $\nabla f(x_{k+1})^Tp_k=(3)(-6)+(-3)(-6)=0$. This establishes that one exact step lowers $f$ from $12$ to $3$ and leaves at a right angle to the next step.

**Remark.** For a vector-valued function with components $f_1,\dots,f_m$, the matrix with rows $\nabla f_1^T,\dots,\nabla f_m^T$ is the Jacobian. For a single function the Jacobian is the row $\nabla f^T$.

## Quadratic approximation

For a quadratic function with positive definite $H$ the minimizer is $x^*=-H^{-1}c$, so from any $x_k$ the step landing on it is

$$
p_k=x^*-x_k=-H^{-1}c-H^{-1}Hx_k=-H^{-1}(Hx_k+c)=-H^{-1}\nabla f(x_k).
$$

With this direction and $\alpha_k=1$ one step reaches the minimizer from any starting point. For the running example at $(1,2)^T$, $H^{-1}=\tfrac1{12}\begin{bmatrix}2&2\\2&8\end{bmatrix}$ and $p_k=-\tfrac1{12}(12,24)^T=(-1,-2)^T$, which lands on $0$.

For a general $f\in C^2$ we replace $f$ near $x_k$ by its second-order Taylor polynomial.

**Definition.** The quadratic approximation of $f$ at $x_k$ is

$$
q(p)=f(x_k)+\nabla f(x_k)^Tp+\tfrac12p^T\nabla^2f(x_k)p .
$$

The model $q$ has the same value, gradient and Hessian as $f$ at $x_k$, so it agrees with $f$ to second order for small steps and may part ways for large ones. It is a quadratic function of $p$ with matrix $\nabla^2f(x_k)$ and vector $\nabla f(x_k)$. If the Hessian is positive definite, $q$ has the unique minimizer

$$
p_k=-\bigl[\nabla^2f(x_k)\bigr]^{-1}\nabla f(x_k),
$$

and in one variable $p_k=-f'(x_k)/f''(x_k)$. Moving to $x_{k+1}=x_k+p_k$ and repeating turns one hard problem into a sequence of quadratic ones. If the Hessian is not positive definite, $q$ is not a bowl and need not have a minimizer.

**Example.** Let $f(x)=e^x-2x$ and $x_0=0$. Then $f(0)=1$, $f'(0)=-1$, $f''(0)=1$, so $q(p)=1-p+\tfrac12p^2$ with minimizer $p=1$ and $x_1=1$, where $f(1)=e-2\approx0.72<1$. From $x_1$, $f'(1)=e-2\approx0.72$ and $f''(1)=e\approx2.72$, so $p\approx-0.26$ and $x_2\approx0.74$. The true minimizer solves $e^x=2$, so $x^*=\ln2\approx0.69$. This establishes that the iterates $0,1,0.74$ close in on $\ln 2$.

**Example.** Return to $f=x_1e^{-x_1^2-x_2^2}$ at $x_k=(-1,0)^T$, near the minimizer $B$. Differentiating the gradient once more,

$$
\nabla^2f=\begin{bmatrix}4x_1^3-6x_1&4x_1^2x_2-2x_2\\4x_1^2x_2-2x_2&4x_1x_2^2-2x_1\end{bmatrix}e^{-x_1^2-x_2^2}.
$$

At $(-1,0)$ the exponential is $e^{-1}$ and every term with $x_2$ vanishes, so $f(x_k)=-\tfrac1e$, $\nabla f(x_k)=\tfrac1e(-1,0)^T$ and $\nabla^2f(x_k)=\tfrac1e\begin{bmatrix}2&0\\0&2\end{bmatrix}$. Then $q(p)=\tfrac1e(-1-p_1+p_1^2+p_2^2)$. The Hessian is positive definite, its inverse is $\tfrac e2I$, and $p_k=-\tfrac e2\cdot\tfrac1e(-1,0)^T=(\tfrac12,0)^T$, so $x_{k+1}=(-\tfrac12,0)^T$. The value falls from $-e^{-1}\approx-0.37$ to $-\tfrac12e^{-1/4}\approx-0.39$. The minimizer has $x_1\approx-0.71$. We moved from $0.29$ on one side to $0.21$ on the other, and one more step gives $x_1=-0.7$. This establishes that the quadratic step decreases $f$ and approaches $B$ quickly, though a single step can overshoot.

**Example.** Let $f=x_1^3+x_1x_2^2$ and $x_0=(1,2)^T$. Then

$$
\nabla f=\begin{bmatrix}3x_1^2+x_2^2\\2x_1x_2\end{bmatrix},\qquad \nabla^2f=\begin{bmatrix}6x_1&2x_2\\2x_2&2x_1\end{bmatrix},
$$

so $f(x_0)=5$, $\nabla f(x_0)=(7,4)^T$, $\nabla^2f(x_0)=\begin{bmatrix}6&4\\4&2\end{bmatrix}$ and $q(p)=5+7p_1+4p_2+3p_1^2+4p_1p_2+p_2^2$. For $p=(\tfrac1{10},-\tfrac1{10})^T$, $q=5+\tfrac7{10}-\tfrac4{10}+\tfrac3{100}-\tfrac4{100}+\tfrac1{100}=5.3$, while the true value is $f(1.1,1.9)=1.331+1.1\cdot3.61\approx5.302$. With $z=(1,-2)^T$, $z^T\nabla^2f(x_0)z=6-16+8=-2<0$. This establishes that $q$ estimates $f$ well for a small step but has no minimizer, since it decreases without bound along $(1,-2)^T$.

## Walking in a feasible set

With a constraint the walk must stay in the feasible set, written $X$ in this part of the lecture and $S$ in [Optimization Problems](/notes/optimization-problems/). Consider

$$
\text{minimize } 4x_1^2+x_2^2-2x_1x_2\quad\text{subject to } x\in X=\{x_1+x_2\ge4\}.
$$

**Lemma.** If $f\in C^1$ and $x^*$ is a local minimizer of $f$ on $X$ lying in the interior of $X$, then $\nabla f(x^*)=0$.

**Proof.** Some ball around $x^*$ lies in $X$, so $x^*$ is a local minimizer of $f$ on that ball. If $\nabla f(x^*)\ne0$, then $p=-\nabla f(x^*)$ is a descent direction, and small steps along it stay in the ball and lower $f$, a contradiction.

The only stationary point of this $f$ is the origin, which violates $0+0\ge4$. Hence a minimizer, if one exists, lies on the boundary line $x_1+x_2=4$. On the boundary not every direction is allowed.

**Definition.** A vector $p$ is a feasible direction at $x\in X$ if $x+\alpha p\in X$ for all sufficiently small $\alpha>0$. A feasible direction that is also a descent direction is a feasible descent direction.

**Proposition.** If $f\in C^1$ and $x^*$ is a local minimizer of $f$ on $X$, there is no feasible descent direction at $x^*$.

**Proof.** A feasible descent direction $p$ would give points $x^*+\alpha p\in X$, arbitrarily close to $x^*$, with $f(x^*+\alpha p)<f(x^*)$.

This condition is necessary, not sufficient.

**Counterexample.** Let $f(x)=x^3$ on $X=\mathbb R$. At $x=0$, $f'(0)p=0$ for every $p$, so no direction is a descent direction. Yet $f(-\alpha)=-\alpha^3<0$ for every $\alpha>0$, so $0$ is not a local minimizer.

For the half-plane above, every direction is feasible at a point with $x_1+x_2>4$. On the line a step changes $x_1+x_2$ by $\alpha(p_1+p_2)$, so the feasible directions are those with $p_1+p_2\ge0$.

**Example.** Start at $x_0=(3,3)^T$. Then $\nabla f(3,3)=(18,0)^T$, and the steepest descent step reaches $(3-18\alpha,3)$. Staying in $X$ requires $6-18\alpha\ge4$, so $\alpha\le\tfrac19$. Without the constraint, $\phi(\alpha)=4(3-18\alpha)^2+9-6(3-18\alpha)$ has $\phi'(\alpha)=-144(3-18\alpha)+108=0$ at $\alpha=\tfrac18>\tfrac19$. So we stop at the boundary with $\alpha_0=\tfrac19$ and $x_1=(1,3)^T$, and $f$ falls from $27$ to $7$.

At $x_1$, $\nabla f(1,3)=(2,4)^T$, and the steepest descent direction $(-2,-4)^T$ has $p_1+p_2=-6<0$, so it is infeasible. Along the boundary the directions $\pm(1,-1)^T$ are feasible, and $\nabla f(x_1)^T(1,-1)^T=-2<0$, so $p_1=(1,-1)^T$ is a feasible descent direction. On $(1+\alpha,3-\alpha)$,

$$
\phi(\alpha)=4(1+\alpha)^2+(3-\alpha)^2-2(1+\alpha)(3-\alpha)=7-2\alpha+7\alpha^2,
$$

minimized at $\alpha_1=\tfrac17$, giving $x_2=(\tfrac87,\tfrac{20}7)^T$ with $f(x_2)=7-\tfrac27+\tfrac17=\tfrac{48}7\approx6.86$.

At $x_2$, $\nabla f(x_2)=(\tfrac{64}7-\tfrac{40}7,\,-\tfrac{16}7+\tfrac{40}7)^T=(\tfrac{24}7,\tfrac{24}7)^T$. For every feasible direction, $\nabla f(x_2)^Tp=\tfrac{24}7(p_1+p_2)\ge0$, so no feasible descent direction remains. The lecture concludes that $x_2$ is the minimizer. Since the absence of feasible descent directions is only necessary, sufficiency needs an argument here. The quadratic expansion supplies it. For any $x\in X$ put $p=x-x_2$. Then $p_1+p_2=(x_1+x_2)-4\ge0$, and

$$
f(x)=f(x_2)+\nabla f(x_2)^Tp+\tfrac12p^THp\ge f(x_2)+\tfrac12p^THp>f(x_2)\quad\text{for }p\ne0,
$$

because $H$ is positive definite. This establishes that $x^*=(\tfrac87,\tfrac{20}7)^T$ is the unique global minimizer on $X$, with value $\tfrac{48}7$.

At $x^*$ the gradient $(\tfrac{24}7,\tfrac{24}7)^T$ is orthogonal to the boundary direction $(1,-1)^T$. It is also orthogonal to its own level curve, so the ellipse at level $\tfrac{48}7$ and the boundary share a tangent. The ellipse touches the line at $x^*$, and every lower ellipse misses $X$. This picture returns when the course treats constraints. A shorter route uses the knowledge that the minimizer is on the line. Substituting $x_2=4-x_1$ gives $g(x_1)=7x_1^2-16x_1+16$, and $g'(x_1)=14x_1-16=0$ gives $x_1=\tfrac87$ again.

**Example.** Minimize $f=x_1^2+x_2^2$ over $X=\{x_1+2x_2\ge5\}$ from $x_0=(5,0)^T$ on the boundary. Feasible directions satisfy $p_1+2p_2\ge0$. The steepest descent direction $-\nabla f(x_0)=(-10,0)^T$ has $p_1+2p_2=-10<0$ and is infeasible. Along the boundary, $\nabla f(x_0)^T(-2,1)^T=-20<0$, so $(-2,1)^T$ is a feasible descent direction, and $\phi(\alpha)=(5-2\alpha)^2+\alpha^2=25-20\alpha+5\alpha^2$ is minimized at $\alpha_0=2$, giving $(1,2)^T$ with $f=5$. There $\nabla f=(2,4)^T$ and $\nabla f^Tp=2(p_1+2p_2)\ge0$ for every feasible $p$. The same expansion argument with $H=2I$ shows that this is the global minimizer. This establishes that $(1,2)^T$ is the point of $X$ closest to the origin, where the circle of level $5$ touches the boundary line.

The next chapter studies the geometry of feasible sets in [Convex Sets](/notes/convex-sets/).
