---
title: Steepest Descent
code: "10"
order: 12
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/10%20-%20Steepest%20Descent.pdf
---

The step length is settled by [Line Search](/notes/line-search/). What remains is the direction, and that is where methods differ. This chapter places steepest descent and the Newton step in one family of directions $d_k=-A_k\nabla f(x_k)$, runs steepest descent with exact line search, and proves that on a strictly convex quadratic it converges linearly with a rate governed by the condition number of the Hessian. It explains the zigzag through the geometry of elliptical level sets and compares steepest descent with Newton's method, which is insensitive to conditioning. It uses descent directions from [Level Curves and Descent](/notes/level-curves/), the Newton step from [Newton's Method](/notes/newton/), and eigenvalues, the spectral theorem and definite matrices from [Linear Algebra](/notes/linear-algebra/).

## Descent direction methods

**Definition.** Let $\nabla f(x_k)\ne0$. A descent direction method walks along

$$
d_k=-A_k\nabla f(x_k),
$$

where $A_k$ is a symmetric $n\times n$ matrix chosen at every step. The choice of $A_k$ is the method.

The choice $A_k=I$ gives the steepest descent direction $-\nabla f(x_k)$. The choice $A_k=(\nabla^2f(x_k))^{-1}$ gives the Newton step $p_k=-(\nabla^2 f(x_k))^{-1}\nabla f(x_k)$. If $\nabla f(x_k)=0$, then $d_k=0$, but then $x_k$ is already stationary and the algorithm stops.

**Proposition.** If $A_k$ is positive definite and $\nabla f(x_k)\ne0$, then $d_k=-A_k\nabla f(x_k)$ is a descent direction.

**Proof.** $\nabla f(x_k)^Td_k=-\nabla f(x_k)^TA_k\nabla f(x_k)<0$, because the quadratic form of a positive definite matrix is positive at every nonzero vector. ∎

A positive definite $A_k$ may rotate and stretch the gradient, but never by $90^\circ$ or more. The inverse Hessian has eigenvalues $1/\lambda_i$, which are positive exactly when the eigenvalues $\lambda_i$ of the Hessian are, so the Newton step is guaranteed to be a descent direction exactly when $\nabla^2f(x_k)\succ0$. Otherwise the proposition says nothing, and the Newton step may go uphill, as for $f(x)=-x^2$.

**Example.** Let $f(x)=4x_1^2+x_2^2-2x_1x_2$ and $x_k=(-1,-2)^T$. The gradient is $(8x_1-2x_2,\,2x_2-2x_1)^T$, so $\nabla f(x_k)=(-4,-2)^T$.

With $A_k=I$, $d_k=(4,2)^T$ and $\nabla f(x_k)^Td_k=-20<0$. The Hessian has rows $(8,-2)$ and $(-2,2)$, is constant, and is positive definite since $8>0$ and its determinant is $12$. The Newton system $8d_1-2d_2=4$, $-2d_1+2d_2=2$ gives $6d_1=6$, so $d_k=(1,2)^T$ with slope $-8<0$, and $x_k+d_k=(0,0)^T$ is the minimizer, as expected for a quadratic.

With the indefinite $A_k=\operatorname{diag}(1,-5)$, $d_k=(4,-10)^T$ and $\nabla f(x_k)^Td_k=-16+20=4>0$. This establishes that a matrix that is not positive definite can produce an uphill direction.

**Example.** Let $f(x)=x_1^4+x_2^4$ and $A_a$ have rows $(1,a)$ and $(a,4)$. By Sylvester's criterion $A_a\succ0$ exactly when $4-a^2>0$, that is $-2<a<2$. At $x_k=(1,1)^T$ the gradient is $(4,4)^T$, $d_k=(-4-4a,\,-4a-16)^T$ and $\nabla f(x_k)^Td_k=-16(5+2a)$, so $d_k$ is a descent direction exactly for $a>-5/2$.

At $x_k=(1,-1)^T$ the gradient is $(4,-4)^T$, $d_k=(4a-4,\,16-4a)^T$ and the slope is $-16(5-2a)$, so descent holds exactly for $a<5/2$. For $a=3$ the matrix is not positive definite, the slope is $-176<0$ at $(1,1)^T$ and $16>0$ at $(1,-1)^T$.

Since a non-positive-definite $A_a$ has some $v\ne0$ with $v^TA_av\le0$, and $(4x_1^3,4x_2^3)$ takes every value in $\mathbb R^2$, some point has $\nabla f=v$ and a non-negative slope there. This establishes that positive definiteness is sufficient for descent at every point, and for this $f$ it is exactly the condition for descent at every point, although at a single point a weaker condition can suffice.

## Steepest descent and the linear model

The name comes from the first-order Taylor model at $x_k$,

$$
\hat f(x_k+d)=f(x_k)+\nabla f(x_k)^Td.
$$

The linear model has no minimum. Along a descent direction it falls forever. So we ask for the direction in which it falls fastest among directions of equal length, $\|d\|_2=1$.

**Proposition.** Among unit vectors in the Euclidean norm, $\nabla f(x_k)^Td$ is minimized by $d=-\nabla f(x_k)/\|\nabla f(x_k)\|$, with minimum value $-\|\nabla f(x_k)\|$.

**Proof.** By Cauchy–Schwarz, $\nabla f(x_k)^Td\ge-\|\nabla f(x_k)\|\,\|d\|=-\|\nabla f(x_k)\|$, and the stated $d$ attains the bound. ∎

The statement depends on the norm used to make directions comparable. Measuring length in another norm, for example $\|d\|_P=\sqrt{d^TP^{-1}d}$ with $P\succ0$, makes $-P\nabla f(x_k)$ the steepest direction instead, which is a member of the family with $A_k=P$. This remark goes beyond the lecture.

Steepest descent automatically satisfies the direction requirements of the line search chapter, with $\cos\theta_k=1$ and gradient relatedness with $\lambda=1$. The Newton step is the analogous optimal step for the second-order model $q$, and by the proposition above it is a descent direction when the Hessian is positive definite.

## The steepest descent algorithm

**Algorithm.** Choose $x_0$ and a tolerance $\varepsilon>0$, and set $k=0$.

1. While $\|\nabla f(x_k)\|>\varepsilon$, set $d_k=-\nabla f(x_k)$, find $\alpha_k$ by exact line search or by the Armijo or Wolfe conditions (for example with backtracking), and set $x_{k+1}=x_k+\alpha_kd_k$, $k\leftarrow k+1$.
2. Output $x_k$, an approximate stationary point.

When $f$ is convex and differentiable on $\mathbb R^n$, a stationary point is a global minimizer. In general the output is only a candidate.

For $f(x)=(x_1-7)^2+(x_2-2)^2$ from $x_0=(9,4)^T$, $d_0=(-4,-4)^T$ and $\phi(\alpha)=2(2-4\alpha)^2$, so $\alpha_0=1/2$ and $x_1=(7,2)^T$, the global minimizer, in one step. On circles the negative gradient points at the centre.

**Example.** Let $f(x)=4x_1^2+x_2^2-2x_1x_2$ with $H$ having rows $(8,-2)$ and $(-2,2)$, minimizer $x^*=0$, and $x_0=(-1,-2)^T$. Then $g_0=(-4,-2)^T$, $g_0^Tg_0=20$, $Hg_0=(-28,4)^T$, $g_0^THg_0=104$, so $\alpha_0=5/26$ and

$$
x_1=(-1,-2)^T+\tfrac{5}{26}(4,2)^T=\left(-\tfrac{3}{13},-\tfrac{21}{13}\right)^T.
$$

Next $g_1=(18/13,-36/13)^T$, and $d_0^Td_1=4\cdot(-18/13)+2\cdot(36/13)=0$, the right-angle turn of exact line search. Then $g_1^Tg_1=1620/169$, $Hg_1=(216/13,-108/13)^T$, $g_1^THg_1=7776/169$, so $\alpha_1=1620/7776=5/24$ and

$$
x_2=\left(-\tfrac{3}{13}-\tfrac{90}{312},\,-\tfrac{21}{13}+\tfrac{180}{312}\right)^T=\left(-\tfrac{27}{52},-\tfrac{27}{26}\right)^T=\tfrac{27}{52}\,x_0.
$$

This establishes that after two steps the iterate returns to the line through $x_0$ and $x^*$ at about half the distance, so the zigzag repeats at a shrinking scale and never reaches $x^*$ in finitely many steps.

**Example.** Let $f(x)=x_1^2+3x_2^2$, $H=\operatorname{diag}(2,6)$, $x_0=(3,1)^T$ and $\varepsilon=1/100$. Suppose $x_k=2^{-k}(3,(-1)^k)^T$. Then $g_k=2^{-k}(6,6(-1)^k)^T$, $g_k^Tg_k=72\cdot4^{-k}$ and $g_k^THg_k=288\cdot4^{-k}$, so $\alpha_k=1/4$ and $x_{k+1}=2^{-k}(3/2,-\tfrac12(-1)^k)^T=2^{-(k+1)}(3,(-1)^{k+1})^T$. By induction the formula holds for all $k$, and $f(x_k)=12/4^k$, so each step leaves a quarter of the value.

The gradient norm is $6\sqrt2/2^k$, which is at most $1/100$ exactly when $2^k\ge600\sqrt2\approx848.5$, first at $k=10$. This establishes that the algorithm stops after ten steps at $x_{10}=(3/1024,1/1024)^T$, near but never equal to $x^*=0$.

## The energy function

For the convergence analysis let

$$
f(x)=\tfrac12x^THx-c^Tx,\qquad H=H^T\succ0.
$$

The gradient is $Hx-c$, so the unique minimizer solves $Hx^*=c$, and $f$ is strictly convex. Write $g_k=\nabla f(x_k)$. Exact steepest descent uses $\alpha_k=g_k^Tg_k/(g_k^THg_k)$ and $x_{k+1}=x_k-\alpha_kg_k$.

**Definition.** The energy function of the quadratic is $E(x)=\tfrac12(x-x^*)^TH(x-x^*)$.

Since $H\succ0$, $E(x)>0$ for $x\ne x^*$ and $E(x^*)=0$. Substituting $c=Hx^*$ and using symmetry of $H$,

$$
\begin{aligned}
f(x)-f(x^*)&=\tfrac12x^THx-x^{*T}Hx-\tfrac12x^{*T}Hx^*+x^{*T}Hx^*\\
&=\tfrac12x^THx-x^{*T}Hx+\tfrac12x^{*T}Hx^*=E(x).
\end{aligned}
$$

So $E$ is the height of $f$ above its minimum, and when $c=0$ it is $f$ itself. For $f(x)=4x_1^2+x_2^2-2x_1x_2-6x_1$ one finds $x^*=(1,1)^T$, $f(x^*)=-3$, and at $x=0$ both $E(0)=\tfrac12(-1,-1)(-6,0)^T=3$ and $f(0)-f(x^*)=3$.

## Fraction removed by one step

**Lemma.** Let $x_k$ be steepest descent iterates with exact line search on $f(x)=\tfrac12x^THx-c^Tx$, $H=H^T\succ0$, and $g_k\ne0$. Then

$$
\frac{E(x_k)-E(x_{k+1})}{E(x_k)}=\frac{(g_k^Tg_k)^2}{(g_k^THg_k)(g_k^TH^{-1}g_k)}.
$$

**Proof.** Since $c=Hx^*$, $g_k=H(x_k-x^*)$, so $x_k-x^*=H^{-1}g_k$ and $E(x_k)=\tfrac12g_k^TH^{-1}HH^{-1}g_k=\tfrac12g_k^TH^{-1}g_k$, using $(H^{-1})^T=H^{-1}$. For the numerator, $E(x_k)-E(x_{k+1})=f(x_k)-f(x_{k+1})$. Expanding $f(x_k-\alpha g_k)$ and using $Hx_k-c=g_k$ gives

$$
f(x_k-\alpha g_k)=f(x_k)-\alpha g_k^Tg_k+\tfrac12\alpha^2g_k^THg_k.
$$

At $\alpha=\alpha_k$ the decrease is $\tfrac12(g_k^Tg_k)^2/(g_k^THg_k)$. Dividing by $\tfrac12g_k^TH^{-1}g_k$ gives the claim. ∎

Equivalently, $E(x_{k+1})=(1-\text{fraction})\,E(x_k)$. For the example $4x_1^2+x_2^2-2x_1x_2$ from $(-1,-2)^T$, solving $Hz=g_0$ gives $H^{-1}g_0=(-1,-2)^T=x_0-x^*$, so $g_0^TH^{-1}g_0=8$ and the fraction is $400/(104\cdot8)=25/52$. Directly, $E(x_0)=4$ and $E(x_1)=27/13$, and $(4-27/13)/4=25/52$ as well.

## The Kantorovich inequality and the rate bound

The fraction depends on $g_k$, which is not known in advance. A guarantee for every step needs a bound depending only on $H$.

**Lemma.** Let $H\in\mathbb R^{n\times n}$ be symmetric positive definite with smallest and largest eigenvalues $\lambda_1$ and $\lambda_n$. Then for every $x\ne0$

$$
\frac{(x^Tx)^2}{(x^THx)(x^TH^{-1}x)}\ge\frac{4\lambda_1\lambda_n}{(\lambda_1+\lambda_n)^2}.
$$

This is the Kantorovich inequality. The lecture states it without proof and refers to Luenberger.

**Proof idea.** For $H=\operatorname{diag}(\lambda_1,\lambda_2)$ put $t=x_1^2/(x_1^2+x_2^2)\in[0,1]$. The reciprocal of the left side is $P(t)=(t\lambda_1+(1-t)\lambda_2)(t/\lambda_1+(1-t)/\lambda_2)$, a downward parabola in $t$ when $\lambda_1<\lambda_2$ with $P(0)=P(1)=1$. Its maximum at $t=1/2$ is $(\lambda_1+\lambda_2)^2/(4\lambda_1\lambda_2)$. The general case reduces to diagonal $H$ by an orthogonal change of variables, followed by a convexity argument over the eigenvalue weights.

**Theorem.** Steepest descent with exact line search on $f(x)=\tfrac12x^THx-c^Tx$, with $H$ symmetric positive definite, satisfies from any $x_0$

$$
E(x_{k+1})\le r\,E(x_k),\qquad r=\left(\frac{\lambda_n-\lambda_1}{\lambda_n+\lambda_1}\right)^2,
$$

and $x_k\to x^*$.

**Proof.** Insert the Kantorovich inequality with $x=g_k$ into the lemma. Then $E(x_{k+1})\le(1-4\lambda_1\lambda_n/(\lambda_1+\lambda_n)^2)E(x_k)$, and

$$
1-\frac{4\lambda_1\lambda_n}{(\lambda_1+\lambda_n)^2}=\frac{\lambda_1^2-2\lambda_1\lambda_n+\lambda_n^2}{(\lambda_1+\lambda_n)^2}=r.
$$

Since $0\le\lambda_n-\lambda_1<\lambda_n+\lambda_1$, $0\le r<1$, and $E(x_k)\le r^kE(x_0)\to0$. With $H=Q\Lambda Q^T$ and $y=Q^T(x-x^*)$, $E(x)=\tfrac12\sum_i\lambda_iy_i^2\ge\tfrac12\lambda_1\|x-x^*\|^2$, hence $\|x_k-x^*\|^2\le(2E(x_0)/\lambda_1)\,r^k\to0$. ∎

This is linear convergence of $E(x_k)=f(x_k)-f(x^*)$ with rate at most $r$. The distance $\|x_k-x^*\|$ is bounded by a constant times $(\sqrt r)^k$. The bound is worst case, and a particular run can do better.

**Example.** For $H$ with rows $(8,-2)$ and $(-2,2)$, the characteristic polynomial $\lambda^2-10\lambda+12$ gives $\lambda=5\pm\sqrt{13}$, so $\lambda_1\lambda_n=12$ and $\lambda_1+\lambda_n=10$. The Kantorovich bound is $48/100=12/25=624/1300$, and the first step removed $25/52=625/1300$, just above it.

The rate bound is $r=(2\sqrt{13}/10)^2=13/25=676/1300$, and the observed ratio $E(x_1)/E(x_0)=27/52=675/1300$ is just below it. Since $x_2=\tfrac{27}{52}x_0$ and $E(tx)=t^2E(x)$ here, every step leaves exactly $27/52$ of the height. This establishes that on this walk the worst-case bound is nearly attained at every step.

**Example.** Let $H$ have rows $(8,2)$ and $(2,5)$, $c=(10,7)^T$ and $x_0=(0,-1)^T$. Then $x^*=(1,1)^T$, $H(x_0-x^*)=(-12,-12)^T$ and $E(x_0)=\tfrac12(12+24)=18$.

The gradient is $g_0=(-12,-12)^T$, $g_0^Tg_0=288$, $Hg_0=(-120,-84)^T$, $g_0^THg_0=2448$, so $\alpha_0=2/17$ and $x_1=(24/17,7/17)^T$. With $x_1-x^*=(7/17,-10/17)^T$ and $H(x_1-x^*)=(36/17,-36/17)^T$, $E(x_1)=\tfrac12(252+360)/289=18/17$.

The eigenvalues are $4$ and $9$, so the Kantorovich bound is $144/169$ and $r=25/169\approx0.148$. The step removed $16/17\ge144/169$ (since $16\cdot169=2704\ge2448=17\cdot144$) and left $1/17\approx0.059<r$. This establishes that a single step can do much better than the worst case.

## The condition number

**Definition.** The condition number of a symmetric positive definite matrix $H$ is

[[ConditionNumberZigzag]]

$$
\kappa=\operatorname{cond}_2H=\|H\|_2\|H^{-1}\|_2=\frac{\lambda_{\max}}{\lambda_{\min}}.
$$

For symmetric positive definite $H$ the singular values are the eigenvalues, so $\|H\|_2=\lambda_{\max}$ and $\|H^{-1}\|_2=1/\lambda_{\min}$. Always $\kappa\ge1$, with equality exactly when all eigenvalues are equal. Dividing numerator and denominator by $\lambda_{\min}$,

$$
r=\left(\frac{\lambda_{\max}-\lambda_{\min}}{\lambda_{\max}+\lambda_{\min}}\right)^2=\left(\frac{\kappa-1}{\kappa+1}\right)^2.
$$

For $\kappa=1$, $r=0$. For $\kappa=10$, $r=81/121\approx0.669$. For $\kappa=100$, $r=9801/10201\approx0.961$, so only about $4\%$ of the height is guaranteed per step, and for $\kappa=1000$ about $0.4\%$. As $\kappa\to\infty$, $r\to1$. The lecture states without proof that for a non-quadratic $f$ the rate near $x^*$ is governed in the same way by the condition number of $\nabla^2f(x^*)$.

**Example.** Let $f(x)=x_1^2+4x_2^2$, $H=\operatorname{diag}(2,8)$, $x_0=(4,1)^T$. Then $\kappa=4$ and $r=(3/5)^2=9/25$. With $E=f$, the iterates $x_1=(12/5,-3/5)^T$ and $x_2=(36/25,9/25)^T$ give $E(x_0)=20$, $E(x_1)=36/5$, $E(x_2)=324/125$, so both ratios equal $9/25$. This establishes that the rate bound is attained exactly on this walk, so it cannot be improved in general.

A bound $E(x_k)\le r^kE(x_0)$ guarantees $E(x_k)\le10^{-6}E(x_0)$ once $k\ge6\ln10/\ln(1/r)$. For $\kappa=2$, $r=1/9$ and $k\ge6.29$, so seven steps suffice (indeed $9^6=531441<10^6<9^7$). As $\kappa$ grows, $\ln(1/r)\to0$ and the required number of steps blows up.

## Level sets and eigenvectors

By the spectral theorem $H=Q\Lambda Q^T$ with orthonormal eigenvectors $q_1,\dots,q_n$. In the coordinates $y_i=q_i^T(x-x^*)$ the energy is a plain sum of squares, $E(x)=\tfrac12\sum_i\lambda_iy_i^2$. The level set $E(x)=c>0$ is therefore

$$
\sum_{i=1}^n\frac{y_i^2}{2c/\lambda_i}=1,
$$

an ellipsoid centred at $x^*$ with axes along the eigenvectors and half-lengths $a_i=\sqrt{2c/\lambda_i}$. The smallest eigenvalue gives the longest axis, because $E$ grows slowly in that direction. The ratio of longest to shortest half-length is $\sqrt{\lambda_{\max}/\lambda_{\min}}=\sqrt\kappa$, so $\kappa$ measures how elongated the level sets are. Equal eigenvalues give spheres.

When $\kappa=1$, $H=\lambda QQ^T=\lambda I$, every vector is an eigenvector, and $-\nabla f(x)=\lambda(x^*-x)$ points at $x^*$ from everywhere. When $\kappa>1$, only along eigenvectors does $H$ preserve direction.

**Proposition.** If $x_0-x^*=v$ is an eigenvector of $H$ with eigenvalue $\lambda$, then steepest descent with exact line search reaches $x^*$ in one step, with $\alpha_0=1/\lambda$.

**Proof.** $g_0=H(x_0-x^*)=\lambda v$, so $\alpha_0=\lambda^2v^Tv/(\lambda^3v^Tv)=1/\lambda$ and $x_1=x_0-\tfrac1\lambda\lambda v=x^*$. ∎

**Example.** Let $f(x)=3x_1^2-2x_1x_2+3x_2^2+2x_1-6x_2$, so $H$ has rows $(6,-2)$ and $(-2,6)$ and $c=(-2,6)^T$. Since $6>0$ and $\det H=32>0$, $H\succ0$, and $Hx=c$ gives $x^*=(0,1)^T$. The equation $(6-\lambda)^2=4$ gives $\lambda_1=4$ with $q_1=(1,1)^T/\sqrt2$ and $\lambda_2=8$ with $q_2=(1,-1)^T/\sqrt2$, so $\kappa=2$ and $r=1/9$.

Writing $u=x-x^*$ and $u=y_1q_1+y_2q_2$, one gets $E=3(u_1^2+u_2^2)-2u_1u_2=2y_1^2+4y_2^2$, so the level set $E=4$ is $y_1^2/2+y_2^2=1$ with half-lengths $\sqrt2$ along $q_1$ and $1$ along $q_2$, ratio $\sqrt2=\sqrt\kappa$.

From $x_0=(1,2)^T$, $x_0-x^*=(1,1)^T$ lies along $q_1$. Then $g_0=(4,4)^T$, $g_0^Tg_0=32$, $Hg_0=(16,16)^T$, $g_0^THg_0=128$, so $\alpha_0=1/4=1/\lambda_1$ and $x_1=(0,1)^T=x^*$. This establishes that a start on an axis of the ellipses is solved in one step even when $\kappa>1$.

**Counterexample.** One-step convergence does not indicate good conditioning. For $H$ with rows $(5,4)$ and $(4,5)$, $\kappa=9$ and $r=16/25$, yet from $x_0=(-2,2)^T$, which lies on the long axis ($Hx_0=x_0$, eigenvalue $1$), the exact step $\alpha_0=1$ lands on $x^*=0$ at once. From starts off the axes the walk zigzags.

## Newton's method and the condition number

On the quadratic $\tfrac12x^THx-c^Tx$ the Hessian is $H$, so from any $x_0$

$$
x_1=x_0-H^{-1}(Hx_0-c)=H^{-1}c=x^*.
$$

Newton's method finishes in one step whatever $\kappa$ is. In eigenvector coordinates the gradient has components $\lambda_iy_i$, so each component of the way to $x^*$ is scaled by its own eigenvalue and the direction bends towards the steep axes. Multiplying by $H^{-1}$ undoes this scaling, and $-H^{-1}\nabla f(x)=-(x-x^*)$ is the straight way to $x^*$. For $f(x)=x_1^2+4x_2^2$ at $(4,1)^T$ the Newton system $2p_1=-8$, $8p_2=-8$ gives $p_0=(-4,-1)^T=-x_0$, while $-\nabla f(x_0)=(-8,-8)^T$ misses the centre.

The price is the Hessian, $n^2$ second derivatives, and a linear solve at every step, against a gradient alone for steepest descent. The trade-off is cost per step against number of steps.

The next chapter, [Modified Newton and Trust Regions](/notes/trust-region/), keeps the fast local behaviour of Newton's method while repairing its failures when the Hessian is not positive definite.
