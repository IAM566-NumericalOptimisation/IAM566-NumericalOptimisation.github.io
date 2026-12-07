---
title: Least Squares Data Fitting
code: "2"
order: 4
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/2%20-%20Least%20Squares%20Data%20Fitting.pdf
---

Given measured data and a family of candidate curves, which curve fits best, and how is it computed? This chapter answers the question for the least squares criterion. It writes data fitting as an unconstrained instance of the general problem from [Optimization Problems](/notes/optimization-problems/), shows that a model linear in its parameters gives a quadratic loss minimized by solving the normal equations, explains what is lost for nonlinear models, and adds norm constraints and penalties (Ridge, Lasso, Elastic Net) to control the size of the parameters. It uses the 2-norm, the 1-norm and matrix products from [Linear Algebra](/notes/linear-algebra/).

## The data fitting problem

We are given data $\{(x_i,y_i)\}_{i=1}^N\subseteq\mathbb R^n\times\mathbb R$, that is, $N$ measurements with input $x_i$ and scalar output $y_i$. In all examples $n=1$.

**Definition.** A model $m(\alpha;x)$ is a function of $x$ whose shape is set by the parameter vector $\alpha$. The parameters stand before the semicolon and the variable after it. The residual of data point $i$ is

$$
f_i(\alpha)=y_i-m(\alpha;x_i),
$$

and $|f_i(\alpha)|$ is the vertical distance between the data point and the curve.

Each data point is charged the loss $\ell_i(\alpha)=\tfrac12 f_i(\alpha)^2$. A miss above and a miss below cost the same, and a point twice as far costs four times as much. The factor $\tfrac12$ only cancels the $2$ produced by differentiation and does not move the minimizer. The total loss is

$$
\ell(\alpha)=\sum_{i=1}^N\ell_i(\alpha)=\frac12\sum_{i=1}^N\bigl(y_i-m(\alpha;x_i)\bigr)^2=\frac12\|y-m(\alpha)\|_2^2,
$$

where $y=(y_1,\dots,y_N)^T$ and $m(\alpha)=(m(\alpha;x_1),\dots,m(\alpha;x_N))^T$. The least squares problem is

$$
\min_{\alpha}\ \frac12\|y-m(\alpha)\|_2^2 .
$$

Every parameter vector is allowed, so this is the general problem with feasible set equal to the whole parameter space. It is unconstrained.

Throughout the chapter the running data are the five points

$$
(x_i,y_i)=(-2,4),\ (-1,2),\ (0,1),\ (1,2),\ (2,6),
$$

and the running model is the parabola $m(\alpha;x)=a+bx+cx^2$ with $\alpha=(a,b,c)^T$. The parameters are ordered by increasing powers of $x$.

**Example.** For $\alpha=(1,0,1)^T$ the model is $1+x^2$, with values $(5,2,1,2,5)$ at the data points and residuals $(-1,0,0,0,1)$. The loss is $\tfrac12(1+1)=1$. For $\alpha=(1,\tfrac12,1)^T$ the model values are $(4,\tfrac32,1,\tfrac52,6)$, the residuals are $(0,\tfrac12,0,-\tfrac12,0)$, and the loss is $\tfrac12(\tfrac14+\tfrac14)=\tfrac14$. This establishes that the second parabola fits better. The next section finds the best one.

**Counterexample.** Fitting more points exactly does not mean fitting better. Take the data $(0,1),(1,2),(2,2),(3,4)$ and lines $a+bx$. The line $1+x$ passes through three of the four points, with residuals $(0,0,-1,0)$ and loss $\tfrac12$. The line $1+\tfrac45x$ passes through only one point, with residuals $(0,\tfrac15,-\tfrac35,\tfrac35)$ and loss $\tfrac12\cdot\tfrac{1+9+9}{25}=\tfrac{19}{50}<\tfrac{25}{50}$. Because errors are squared, one residual of size $1$ costs more than three residuals of size at most $\tfrac35$. Least squares prefers to miss many points a little rather than one point a lot.

## Linear least squares

**Definition.** A model is linear in its parameters if it has the form

$$
m(\alpha;x)=a\,\phi_1(x)+b\,\phi_2(x)+c\,\phi_3(x)
$$

for fixed functions $\phi_j$, and analogously for any number of parameters.

The functions $\phi_j$ may be as curved as we like. Linearity refers to the parameters, so doubling $\alpha$ doubles the model. The parabola has $\phi_1=1$, $\phi_2=x$, $\phi_3=x^2$, and $a+b\sin x+c\cos x$ is another linear model.

### The matrix form

Evaluating a linear model at all data points gives

$$
m(\alpha)=\begin{bmatrix}\phi_1(x_1)&\phi_2(x_1)&\phi_3(x_1)\\ \vdots&\vdots&\vdots\\ \phi_1(x_N)&\phi_2(x_N)&\phi_3(x_N)\end{bmatrix}\begin{bmatrix}a\\ b\\ c\end{bmatrix}=X\alpha .
$$

The matrix $X$ has one row per data point and one column per parameter. It is built from the inputs $x_i$ alone and contains no parameter. For the parabola the row of point $i$ is $(1,x_i,x_i^2)$, and $X$ is called a Vandermonde matrix. For the running data,

$$
X=\begin{bmatrix}1&-2&4\\1&-1&1\\1&0&0\\1&1&1\\1&2&4\end{bmatrix},\qquad y=\begin{bmatrix}4\\2\\1\\2\\6\end{bmatrix}.
$$

For $\alpha=(1,0,1)^T$ the product $X\alpha$ is the sum of the first and third columns, $(5,2,1,2,5)^T$, the model values found above. The least squares problem becomes

$$
\min_\alpha\ \frac12\|y-X\alpha\|_2^2 .
$$

### The loss is a quadratic function

Using $\|v\|_2^2=v^Tv$,

$$
\|y-X\alpha\|_2^2=(y-X\alpha)^T(y-X\alpha)=y^Ty-\alpha^TX^Ty-y^TX\alpha+\alpha^TX^TX\alpha .
$$

Each term is a scalar, and the two middle terms are transposes of each other, hence equal. Therefore

$$
\ell(\alpha)=d+c^T\alpha+\alpha^TH\alpha,\qquad d=\tfrac12 y^Ty,\quad c=-X^Ty,\quad H=\tfrac12X^TX .
$$

The vector $c$ here is unrelated to the parameter $c$ of the parabola. The loss has a constant part, a part linear in $\alpha$, and a part in which parameters are multiplied in pairs, the many-variable analogue of $d+c\alpha+h\alpha^2$. The lecture puts the factor $\tfrac12$ inside $H$ in this chapter. From [Level Curves and Descent](/notes/level-curves/) on, quadratics are written $\tfrac12 x^THx+c^Tx+d$, and the matrix of this loss is then $X^TX$.

**Example.** For the running data every entry of $X^Ty$ and $X^TX$ is an inner product of columns,

$$
y^Ty=61,\qquad X^Ty=\begin{bmatrix}15\\4\\44\end{bmatrix},\qquad X^TX=\begin{bmatrix}5&0&10\\0&10&0\\10&0&34\end{bmatrix}.
$$

For instance $(X^Ty)_2=-8-2+0+2+12=4$ and $(X^TX)_{33}=16+1+0+1+16=34$. Hence $d=\tfrac{61}2$, $c=(-15,-4,-44)^T$ and $H=\tfrac12X^TX$. For $\alpha=(1,0,1)^T$ we get $c^T\alpha=-59$ and $\alpha^TH\alpha=\tfrac12(5+2\cdot10+34)=\tfrac{59}2$, so $\ell=\tfrac{61}2-59+\tfrac{59}2=1$. This establishes that the quadratic form reproduces the loss computed from residuals.

A frequent slip in expanding by hand concerns the off-diagonal entries of $H$. They appear twice in $\alpha^TH\alpha$, once on each side of the diagonal. For the line $a+bx$ through $(1,1),(2,3),(3,2)$ the loss is $7-6a-13b+\tfrac32a^2+6ab+7b^2$, and $H=\begin{bmatrix}3/2&3\\3&7\end{bmatrix}$ has off-diagonal entry $3$, which produces the coefficient $6$ of $ab$.

### The normal equations

**Theorem.** A vector $\alpha^*$ minimizes $\ell(\alpha)=\tfrac12\|y-X\alpha\|_2^2$ if and only if it satisfies the normal equations

$$
X^TX\alpha^*=X^Ty .
$$

The minimizer is unique if and only if the columns of $X$ are linearly independent, and then $\alpha^*=(X^TX)^{-1}X^Ty$.

**Proof.** For symmetric $H$ the gradient of $c^T\alpha$ is $c$ and the gradient of $\alpha^TH\alpha$ is $2H\alpha$, so

$$
\nabla\ell(\alpha)=c+2H\alpha=-X^Ty+X^TX\alpha .
$$

If $\alpha^*$ is a minimizer of this differentiable function on all of the parameter space, then $\nabla\ell(\alpha^*)=0$, which is the normal equation. Conversely, suppose $\alpha^*$ satisfies it. For any step $p$, expanding gives

$$
\ell(\alpha^*+p)=\ell(\alpha^*)+p^T\bigl(X^TX\alpha^*-X^Ty\bigr)+\tfrac12\|Xp\|_2^2=\ell(\alpha^*)+\tfrac12\|Xp\|_2^2\ge\ell(\alpha^*),
$$

so $\alpha^*$ is a global minimizer. Equality holds exactly when $Xp=0$. If the columns of $X$ are independent, $Xp=0$ forces $p=0$, every other point is strictly worse, and $X^TX$ is invertible. If they are dependent, any nonzero $p$ with $Xp=0$ gives another minimizer $\alpha^*+p$.

The minimization has become a linear system with one equation per parameter, however many data points there are. The proof also shows that $\alpha^TX^TX\alpha=\|X\alpha\|_2^2\ge0$, which is the precise sense in which the graph of $\ell$ is a bowl opening upward. The normal equations can be rewritten as $X^T(y-X\alpha^*)=0$, so the residual vector is orthogonal to every column of $X$. This is the origin of the name "normal".

**Example.** For the running data the normal equations are

$$
\begin{bmatrix}5&0&10\\0&10&0\\10&0&34\end{bmatrix}\begin{bmatrix}a\\b\\c\end{bmatrix}=\begin{bmatrix}15\\4\\44\end{bmatrix}.
$$

The second row gives $b=\tfrac25$. Subtracting twice the first row $5a+10c=15$ from the third row $10a+34c=44$ gives $14c=14$, so $c=1$ and $a=1$. The best parabola is $1+\tfrac25x+x^2$, with model values $(\tfrac{21}5,\tfrac85,1,\tfrac{12}5,\tfrac{29}5)$ and residuals $(-\tfrac15,\tfrac25,0,-\tfrac25,\tfrac15)$. The loss is $\tfrac12\cdot\tfrac{1+4+0+4+1}{25}=\tfrac15$, smaller than the values $1$ and $\tfrac14$ tried earlier. The residuals sum to zero, as orthogonality to the column of ones requires. This establishes the least squares parabola and its minimal loss $\tfrac15$.

### Interpolation

If there are as many data points as parameters and $X$ is square and invertible, we can solve $X\alpha=y$ directly. All residuals vanish and $\ell=0$, the smallest value a sum of squares can take. Fitting becomes interpolation. The normal equations agree, since multiplying $X^TX\alpha=X^Ty$ by $(X^T)^{-1}$ leaves $X\alpha=y$.

**Example.** Keep only $(-2,4),(0,1),(2,6)$. The system $X\alpha=y$ has rows $a-2b+4c=4$, $a=1$, $a+2b+4c=6$. Then $-2b+4c=3$ and $2b+4c=5$, so $c=1$, $b=\tfrac12$, and the interpolating parabola is $1+\tfrac12x+x^2$. This is the second parabola tried earlier, whose loss on all five points is $\tfrac14>\tfrac15$. This establishes that passing exactly through some of the points is not the best fit to all of them.

## Nonlinear least squares

**Definition.** A model is nonlinear in its parameters if $\alpha$ enters in any way other than as a plain multiplier of a known function of $x$, as in $m(\alpha;x)=c\,e^{ax}$ with $\alpha=(a,c)^T$.

Here $c$ still enters linearly but $a$ does not, since $e^{ax}$ cannot be written as $a$ times a function free of $a$. There is no matrix $X$ with $m(\alpha)=X\alpha$. What remains is the residual vector

$$
f(\alpha)=\begin{bmatrix}y_1-m(\alpha;x_1)\\ \vdots\\ y_N-m(\alpha;x_N)\end{bmatrix},\qquad \min_\alpha\ \frac12\|f(\alpha)\|_2^2 ,
$$

called a nonlinear least squares problem. The lecture writes the residual vector as $\vec f$. Later chapters call it $F$ with Jacobian $J$. The linear case is the special case $f(\alpha)=y-X\alpha$. For a general model the quadratic structure and the normal equations are lost.

**Example.** Fit $m(a;x)=e^{ax}$ to the three points $(0,1),(1,2),(2,6)$. The first residual is $1-e^0=0$, so

$$
\ell(a)=\tfrac12(2-e^a)^2+\tfrac12(6-e^{2a})^2,\qquad \ell(0)=\tfrac12+\tfrac{25}2=13 .
$$

The lecture tabulates $\ell(-1)\approx18.5$, $\ell(0.5)\approx5.4$, $\ell(0.9)\approx0.1$, $\ell(1.3)\approx29.2$. Moving $0.4$ to the left of $0.9$ costs about $5.3$ while moving $0.4$ to the right costs about $29.1$, so $\ell$ is far from symmetric about its minimum. As $a\to-\infty$ both exponentials vanish and $\ell\to\tfrac12(4+36)=20$, so $\ell$ flattens instead of growing. A quadratic does neither. The stationarity condition

$$
\ell'(a)=-(2-e^a)e^a-2(6-e^{2a})e^{2a}=0
$$

is not linear in $a$. A numerical solver gives $a\approx0.89$ with $\ell\approx0.1$. This establishes that a nonlinear model gives a non-quadratic loss whose minimizer requires an iterative method.

The strategy of the rest of the course is to replace the loss near the current point by a quadratic, which we know how to minimize, move to that minimizer, and repeat.

**Counterexample.** Linearizing by a logarithm does not solve the original problem. Fit $c\,e^{ax}$ to $(0,1),(1,2),(2,8)$. Since $\ln m=\ln c+ax$ is linear in $(\ln c,a)$, we may fit a line to $y'=(\ln1,\ln2,\ln8)=\ln2\,(0,1,3)$. The normal equations are $3\ln c+3a=4\ln2$ and $3\ln c+5a=7\ln2$, so $a=\tfrac32\ln2\approx1.04$ and $\ln c=-\tfrac16\ln2$, $c\approx0.89$. The model values $(0.89,2.52,7.13)$ give residuals $(0.11,-0.52,0.87)$ and original loss $\approx0.52$. A numerical solver finds $a\approx1.28$, $c\approx0.61$ with loss $\approx0.1$. The logarithm changed what a residual is, since it minimized the squares of $\ln y_i-\ln m(\alpha;x_i)$. Its result is useful as a starting point, not as the least squares solution.

## Constraints and penalties

The smallest loss can be a bad answer. With noisy data or many parameters the fit follows the noise and pays with large parameters.

**Example.** The line $1+x$ is measured at $x=1$ and $x=1+h$ with errors $+\delta$ and $-\delta$, so $y_1=2+\delta$ and $y_2=2+h-\delta$. Interpolating, $a+b=2+\delta$ and $a+(1+h)b=2+h-\delta$, so $hb=h-2\delta$, $b=1-2\delta/h$ and $a=1+\delta+2\delta/h$. The loss is zero, but the data error is divided by $h$. For $h=\delta=\tfrac1{10}$ the fitted line is $\tfrac{31}{10}-x$, so an error of $\tfrac1{10}$ in the data became an error of about $2$ in each parameter. This establishes that a small loss alone does not protect the parameters, which motivates asking for small parameters as well.

### A constraint or a penalty

There are two ways of asking for small parameters, with a norm still to be chosen. The constrained form restricts the model space,

$$
\min_\alpha\ \frac12\|y-X\alpha\|_2^2\quad\text{subject to}\quad\|\alpha\|\le B .
$$

The penalized form keeps the problem unconstrained,

$$
\min_\alpha\ \frac12\|y-X\alpha\|_2^2+\lambda\|\alpha\|,\qquad\lambda\ge0 .
$$

The penalty parameter $\lambda$ sets how much the size of $\alpha$ matters compared to the fit. With $\lambda=0$ we recover least squares, and a very large $\lambda$ pushes $\alpha$ toward zero.

**Proposition.** If $\alpha_\lambda$ solves the penalized problem, then $\alpha_\lambda$ solves the constrained problem with $B=\|\alpha_\lambda\|$. The same holds with $\|\alpha\|$ replaced by $\|\alpha\|^2$ in both problems.

**Proof.** Let $\|\alpha\|\le B=\|\alpha_\lambda\|$. Optimality of $\alpha_\lambda$ gives $\tfrac12\|y-X\alpha\|_2^2+\lambda\|\alpha\|\ge\tfrac12\|y-X\alpha_\lambda\|_2^2+\lambda\|\alpha_\lambda\|$. Rearranging, $\tfrac12\|y-X\alpha\|_2^2\ge\tfrac12\|y-X\alpha_\lambda\|_2^2+\lambda(\|\alpha_\lambda\|-\|\alpha\|)\ge\tfrac12\|y-X\alpha_\lambda\|_2^2$, because $\lambda\ge0$ and $\|\alpha\|\le\|\alpha_\lambda\|$.

So a larger $\lambda$ plays the role of a smaller $B$. The lecture states that the two forms lead to the same solutions. The direction proved here is the elementary one. The converse, that every constrained solution comes from some $\lambda$, uses convexity and Lagrange multipliers and is not proved in this chapter.

### Ridge, Lasso and Elastic Net

The choice of norm gives three standard problems,

$$
\begin{aligned}
\text{Ridge}&:\ \tfrac12\|y-X\alpha\|_2^2+\tfrac\lambda2\|\alpha\|_2^2,\\
\text{Lasso}&:\ \tfrac12\|y-X\alpha\|_2^2+\lambda\|\alpha\|_1,\\
\text{Elastic Net}&:\ \tfrac12\|y-X\alpha\|_2^2+\lambda_1\|\alpha\|_1+\tfrac{\lambda_2}2\|\alpha\|_2^2 .
\end{aligned}
$$

For three parameters $\|\alpha\|_2^2=a^2+b^2+c^2$ and $\|\alpha\|_1=|a|+|b|+|c|$.

**Proposition.** For every $\lambda>0$ the Ridge problem has exactly one solution, characterized by $(X^TX+\lambda I)\alpha=X^Ty$.

**Proof.** The penalty $\tfrac\lambda2\alpha^T\alpha$ keeps the loss quadratic and adds $\lambda\alpha$ to the gradient, so stationarity reads $-X^Ty+X^TX\alpha+\lambda\alpha=0$. The matrix $X^TX+\lambda I$ satisfies $z^T(X^TX+\lambda I)z=\|Xz\|_2^2+\lambda\|z\|_2^2>0$ for $z\ne0$, so it is invertible even when $X^TX$ is not. The expansion argument of the normal-equations theorem, with $\tfrac12\|Xp\|_2^2$ replaced by $\tfrac12\|Xp\|_2^2+\tfrac\lambda2\|p\|_2^2$, shows that the stationary point is the strict global minimizer.

**Example.** For the running data and $\lambda=1$ the Ridge system has rows $6a+10c=15$, $11b=4$, $10a+35c=44$. Then $b=\tfrac4{11}\approx0.36$. Multiplying the first row by $\tfrac72$ gives $21a+35c=\tfrac{105}2$, and subtracting the third row gives $11a=\tfrac{17}2$, so $a=\tfrac{17}{22}\approx0.77$ and $c=\tfrac{15-6a}{10}=\tfrac{57}{55}\approx1.04$. The lecture gives $\alpha\approx(0.39,0.2,0.91)^T$ for $\lambda=10$, and solving the system $15a+10c=15$, $20b=4$, $10a+44c=44$ confirms it ($b=\tfrac15$, $c=\tfrac{51}{56}$, $a=\tfrac{11}{28}$). The comparison is

| $\lambda$ | $a$ | $b$ | $c$ | $\Vert\alpha\Vert_2$ | $\frac12\Vert y-X\alpha\Vert_2^2$ |
|---|---|---|---|---|---|
| 0 | 1 | 0.4 | 1 | 1.47 | 0.2 |
| 1 | 0.77 | 0.36 | 1.04 | 1.34 | 0.28 |
| 10 | 0.39 | 0.2 | 0.91 | 1.01 | 2.0 |

This establishes the trade-off. As $\lambda$ grows the norm shrinks and the fit worsens, no parameter becomes exactly zero, and $c$ even grows at first.

**Example.** Return to the noisy pair with $h=\delta=\tfrac1{10}$, so $X$ has rows $(1,1)$ and $(1,\tfrac{11}{10})$ and $y=(\tfrac{21}{10},2)^T$. With $\lambda=\tfrac1{10}$,

$$
X^TX+\lambda I=\begin{bmatrix}21/10&21/10\\21/10&231/100\end{bmatrix},\qquad X^Ty=\begin{bmatrix}41/10\\43/10\end{bmatrix}.
$$

Subtracting the first row from the second gives $\tfrac{21}{100}b=\tfrac2{10}$, so $b=\tfrac{20}{21}\approx0.95$, and the first row gives $a+b=\tfrac{41}{21}$, so $a=1$. This establishes that a small penalty recovers nearly the true line $1+x$ instead of $\tfrac{31}{10}-x$, at the price of a loss of about $0.012$ instead of $0$.

### Why Lasso sets parameters to zero

Lasso tends to set some parameters exactly to zero, removing terms from the model. In the constrained form with two parameters, the solution is where the smallest level curve of the loss around the least squares solution first touches the feasible set. For the 2-norm that set is a disc without corners, so nothing pulls the touching point onto an axis. For the 1-norm the set $|a|+|b|\le B$ is a diamond with corners on the axes, and a growing level curve often meets a corner first, where one parameter is zero. This picture is a heuristic. The scalar computation below makes it exact.

[[PenaltyGeometry]]

**Example.** In the running data $b$ is decoupled, since the second row of $X^TX$ involves only $b$. The part of the loss containing $b$ is $5b^2-4b$, which we write as $pb^2-qb$ with $p,q>0$. Least squares gives $2pb-q=0$, $b=q/(2p)=\tfrac25$. Ridge adds $\tfrac\lambda2b^2$ and gives $b=q/(2p+\lambda)$, which shrinks but never reaches zero. Lasso adds $\lambda|b|$. For $b>0$ the derivative is $2pb-q+\lambda$, so $b=(q-\lambda)/(2p)$ when $\lambda<q$. When $\lambda\ge q$, the derivative $2pb-q+\lambda$ is positive for every $b>0$, and for $b<0$ each of $pb^2$, $-qb$ and $\lambda|b|$ is positive, so the minimizer is exactly $b=0$. Elastic Net gives $b=(q-\lambda_1)/(2p+\lambda_2)$ for $\lambda_1<q$ and $b=0$ afterwards. This establishes that Lasso removes $b$ at $\lambda=q$, that $\lambda_2$ only shrinks, and that $\lambda_1$ alone decides when the parameter disappears.

**Example.** Suppose the columns of $X$ are mutually orthogonal, as for $a+b\sin x+c\cos x$ at $x=0,\pi/2,\pi,3\pi/2$. Then $X^TX=\operatorname{diag}(d_1,d_2,d_3)$ with $d_i>0$, write $X^Ty=g$, and

$$
\ell(\alpha)=\tfrac12y^Ty+\sum_{i=1}^3\Bigl(\tfrac12d_i\alpha_i^2-g_i\alpha_i\Bigr).
$$

Each parameter has its own term. Least squares gives $\alpha_i^*=g_i/d_i$ and Ridge gives $\alpha_i=g_i/(d_i+\lambda)$. For Lasso the scalar argument above, applied on each side of zero, gives

$$
\alpha_i=\begin{cases}(g_i-\lambda)/d_i, & g_i>\lambda,\\ 0, & |g_i|\le\lambda,\\ (g_i+\lambda)/d_i, & g_i<-\lambda.\end{cases}
$$

This establishes that with orthogonal columns Lasso removes $\alpha_i$ exactly when $\lambda$ reaches $|g_i|$, so the parameter with the smallest entry of $|X^Ty|$ disappears first. The $d_i$ only set how fast a parameter shrinks. Ridge at the same $\lambda$ keeps every parameter with $g_i\ne0$ nonzero.

The next chapter studies level curves, quadratic functions and descent directions, which turn minimization into a walk, in [Level Curves and Descent](/notes/level-curves/).
