---
title: Modified Newton and Trust Regions
code: "11"
order: 13
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/11%20-%20Modified%20Newton%20and%20Trust%20Regions.pdf
---

Newton's method jumps to the stationary point of a quadratic model, and this chapter asks how that idea can be made safe when the Hessian is not positive definite or the starting point is far from a minimizer. Two repairs are developed. Modified Newton keeps the line search and replaces the Hessian by a positive definite matrix. Trust-region methods drop the step length altogether and minimize the model only inside a ball whose radius is adjusted from step to step. The chapter uses the Newton step and the quadratic model from [Newton's Method](/notes/newton/), the Armijo condition and backtracking from [Line Search](/notes/line-search/), descent directions from [Steepest Descent](/notes/steepest-descent/), and eigenvalues and the Cholesky factorization from [Linear Algebra](/notes/linear-algebra/). Throughout, $f\in C^2$, $g_k=\nabla f(x_k)$ and $H_k=\nabla^2 f(x_k)$.

## Modified Newton's method

For a general $f\in C^2$ the Newton step $p_k^N$, defined by $H_kp_k^N=-g_k$, has three drawbacks. Each step needs the Hessian and an $n\times n$ linear system, about $n^3$ operations. When $H_k$ is not positive definite the step may point uphill. And the method converges only locally, from $x_0$ close to a minimizer. This chapter addresses the second and third drawbacks. The first is the subject of [Quasi-Newton Methods](/notes/quasi-newton/).

### Shifting the Hessian

The lecture writes $\mu_i$ for the eigenvalues of $H_k$, so that they do not clash with the shift $\lambda_k\ge0$. If $H_kv=\mu_iv$, then

$$
M_k v=(H_k+\lambda_kI)v=(\mu_i+\lambda_k)v,
$$

so adding $\lambda_k$ to the diagonal moves every eigenvalue up by $\lambda_k$ and keeps the eigenvectors.

**Algorithm.** Modified Newton's method.

1. Choose $x_0$, a tolerance $\varepsilon>0$ and a floor $\delta>0$. Set $k=0$.
2. While $\|g_k\|>\varepsilon$, do the following.
   1. Take the smallest $\lambda_k\ge0$ for which the smallest eigenvalue of $M_k=H_k+\lambda_kI$ is at least $\delta$.
   2. Solve $M_kd_k=-g_k$.
   3. Find $\alpha_k$ by a line search, set $x_{k+1}=x_k+\alpha_kd_k$ and increase $k$.

The conditions $\mu_{\min}+\lambda_k\ge\delta$ and $\lambda_k\ge0$ give the smallest admissible shift

$$
\lambda_k=\max\{0,\ \delta-\mu_{\min}\}.
$$

When $\mu_{\min}\ge\delta$ there is no shift, and with $\alpha_k=1$ the method is classical Newton.

**Proposition.** If $g_k\ne0$, then $d_k$ is a descent direction, and it is the unique minimizer of the convex model $f(x_k)+g_k^Td+\frac12 d^TM_kd$.

**Proof.** The matrix $M_k$ is symmetric with eigenvalues at least $\delta>0$, so it is positive definite and so is $M_k^{-1}$. Hence $g_k^Td_k=-g_k^TM_k^{-1}g_k<0$. The model has gradient $g_k+M_kd$, which vanishes exactly at $d_k$, and its Hessian $M_k$ is positive definite, so this stationary point is the unique global minimizer of the model.

The inverse in $d_k=-M_k^{-1}g_k$ is notation only. In practice the system is solved through a Cholesky factorization. The floor $\delta$ is required, not merely $\mu_{\min}+\lambda_k>0$, because a tiny eigenvalue of $M_k$ divides the gradient component along its eigenvector and produces a huge step. With the eigenvalues of $M_k$ kept between $\delta$ and a fixed upper bound, the directions meet the requirements of the backtracking theorem in [Line Search](/notes/line-search/), and under the assumptions of that theorem $\lim_{k\to\infty}\|g_k\|=0$ from any $x_0$. This repairs the third drawback.

**Example.** Let $f(x)=\frac14(x_1^4+x_2^4)+\frac12x_1^2+2x_1x_2+\frac12x_2^2+x_1-x_2$ and $x_0=(0,0)^T$. Differentiation gives

$$
g(x)=\begin{pmatrix}x_1^3+x_1+2x_2+1\\ x_2^3+2x_1+x_2-1\end{pmatrix},\qquad
\nabla^2 f(x)=\begin{pmatrix}3x_1^2+1&2\\2&3x_2^2+1\end{pmatrix},
$$

so $f(x_0)=0$, $g_0=(1,-1)^T$ and $H_0=\begin{pmatrix}1&2\\2&1\end{pmatrix}$. The Newton system reads $p_1+2p_2=-1$ and $2p_1+p_2=1$. Adding the rows gives $p_1=-p_2$, and then $p_2=-1$. Thus $p_0^N=(1,-1)^T$ and $g_0^Tp_0^N=1+1=2>0$. The Newton step points uphill, and indeed $f(1,-1)=\frac12+\frac12-2+\frac12+2=\frac32>0$. Here $\det H_0=-3<0$, so the model is a saddle and the step went to its stationary point.

The eigenvalues of $H_0$ solve $(1-\mu)^2=4$, so $\mu=-1$ and $\mu=3$. With $\delta=1$ the shift is $\lambda_0=\max\{0,1-(-1)\}=2$ and $M_0=\begin{pmatrix}3&2\\2&3\end{pmatrix}$ has eigenvalues $1$ and $5$. The system $3d_1+2d_2=-1$, $2d_1+3d_2=1$ gives $d_2=-d_1$ and $d_1=-1$, so $d_0=(-1,1)^T$ with slope $g_0^Td_0=-2<0$. Backtracking with $\alpha=1,\frac12,\dots$ and Armijo constant $\frac14$ asks for $f(x_0+\alpha d_0)\le-\alpha/2$. At $\alpha=1$,

$$
f(-1,1)=\tfrac12+\tfrac12-2+\tfrac12-2=-\tfrac52\le-\tfrac12,
$$

so $\alpha_0=1$ and $x_1=(-1,1)^T$. The gradient $g_0$ is an eigenvector of $H_0$ for $\mu=-1$, so Newton divided it by $-1$ and returned $+g_0$, while the shift moved that eigenvalue to $+1$ and returned $-g_0$. The example establishes that the Newton step is an ascent direction at $x_0$, while the shifted step decreases $f$ from $0$ to $-5/2$ with a full step.

### The modified Cholesky decomposition

Computing eigenvalues costs more than the linear system. The Cholesky factorization that solves the system is already a test of positive definiteness. In the form $A=\tilde LD\tilde L^T$, with $\tilde L$ unit lower triangular, a positive definite $A$ has every $d_{jj}>0$, so a matrix that is not positive definite produces some $d_{jj}\le0$. The modified decomposition replaces such a $d_{jj}$ by a positive number, for example $|d_{jj}|$, and continues. The entry $a_{jj}$ is used only to compute $d_{jj}$, so raising $d_{jj}$ by $e_j$ is the exact factorization of a modified Hessian,

$$
H_k+E=\tilde LD\tilde L^T,\qquad E=\operatorname{diag}(e_1,\dots,e_n),\quad e_j\ge0.
$$

A positive definite Hessian gives $E=0$ and the Newton step. As with $\delta$ above, the replacement values should stay above a tolerance and below a bound.

**Example.** For the same $f$ at $x_0=(0,0)^T$, write $\tilde LD\tilde L^T=\begin{pmatrix}d_{11}&ld_{11}\\ld_{11}&l^2d_{11}+d_{22}\end{pmatrix}$ and compare with $H_0$. Column by column, $d_{11}=1$, $l=2$ and $d_{22}=1-4=-3\le0$. Replacing $d_{22}$ by $3$ raises it by $e_2=6$, so $H_0+E=\begin{pmatrix}1&2\\2&7\end{pmatrix}$. The triangular solves for $-g_0=(-1,1)^T$ are $y_1=-1$, $y_2=1+2=3$, then $z_1=-1$, $z_2=1$, then $d_2=1$, $d_1=-1-2=-3$. So $d_0=(-3,1)^T$ with slope $-3-1=-4<0$. Armijo now asks for $f(x_0+\alpha d_0)\le-\alpha$. The full step fails, since $f(-3,1)=\frac{41}{2}+\frac92-6+\frac12-4=\frac{31}{2}>-1$. The half step passes,

$$
f\!\left(-\tfrac32,\tfrac12\right)=\tfrac{41}{32}+\tfrac{36}{32}-\tfrac{48}{32}+\tfrac{4}{32}-\tfrac{64}{32}=-\tfrac{31}{32}\le-\tfrac12 .
$$

Hence $\alpha_0=\frac12$ and $x_1=(-\frac32,\frac12)^T$. The smallest eigenvalue of $H_0+E$ is $4-\sqrt{13}\approx0.39<\delta=1$, which explains why this direction is longer than the shifted one and had to be halved. The example establishes that the factorization-based repair also yields a descent direction, here at the price of one backtracking step.

## The trust-region model

The quadratic model is reliable only near $x_k$, and its stationary point may lie far away. A trust-region method first decides how far the model is trusted and then moves to the best point of the model within that distance. In the step $p=x-x_k$ the model is

$$
f_q(p)=f(x_k)+g_k^Tp+\tfrac12p^TH_kp,\qquad f_q(0)=f(x_k).
$$

**Definition.** For a radius $\Delta_k>0$ the trust region is the ball $\Omega_k=\{x:\|x-x_k\|\le\Delta_k\}$, in one variable the interval $[x_k-\Delta_k,x_k+\Delta_k]$. The trust-region subproblem is

$$
\min_{p}\ f_q(p)\quad\text{subject to}\quad \|p\|\le\Delta_k ,
$$

and its global minimizer $p^*$ is the trust-region step, $x_{k+1}=x_k+p^*$.

A minimizer always exists by the Weierstrass theorem, since $f_q$ is continuous and the ball is compact. This holds even when $H_k$ is indefinite, in which case the lowest point may lie on the boundary. There is no step length. The region fixes length and direction together and the whole $p^*$ is taken.

### Conditions for the subproblem

**Theorem.** A vector $p^*$ is a global minimizer of the trust-region subproblem if and only if $\|p^*\|\le\Delta_k$ and there is $\lambda\ge0$ with

$$
(H_k+\lambda I)p^*=-g_k,\qquad \lambda\,(\Delta_k-\|p^*\|)=0,\qquad H_k+\lambda I\ \text{positive semidefinite}.
$$

**Proof idea.** The lecture states this theorem without proof, and the necessity direction requires a Lagrangian argument that we also omit. The sufficiency direction is short, and the following argument is an addition to the lecture. Assume the three conditions and let $\|p\|\le\Delta_k$. Using $g_k=-(H_k+\lambda I)p^*$ and expanding,

$$
f_q(p)-f_q(p^*)=\tfrac12(p-p^*)^T(H_k+\lambda I)(p-p^*)+\tfrac{\lambda}{2}\left(\|p^*\|^2-\|p\|^2\right).
$$

The first term is nonnegative by semidefiniteness. If $\lambda=0$ the second term vanishes, and if $\lambda>0$ complementarity gives $\|p^*\|=\Delta_k\ge\|p\|$. Either way $f_q(p)\ge f_q(p^*)$.

Here $\lambda$ is the Lagrange multiplier of the constraint, and complementarity leaves two cases. Either $\lambda=0$, and $p^*$ is a Newton step inside the ball or on its edge with $H_k$ positive semidefinite. Or $\lambda>0$, and $p^*$ lies on the boundary. In practice one tries the Newton step first and otherwise searches for the $\lambda>0$ that puts the step on the boundary. The matrix $H_k+\lambda I$ is the $M_k$ of modified Newton, and also the $X^TX+\lambda I$ of ridge regression in [Least Squares Data Fitting](/notes/least-squares/), now with $\lambda$ determined by the radius.

**Example.** Let $f(x)=\frac14x^4-\frac12x^2$ on $\mathbb R$, with $f'(x)=x^3-x$ and $f''(x)=3x^2-1$. In one variable the conditions read $(f''(x_k)+\lambda)p=-f'(x_k)$, $\lambda(\Delta_k-|p|)=0$ and $f''(x_k)+\lambda\ge0$.

At $x_k=2$ we have $f(2)=2$, $f'(2)=6$, $f''(2)=11$, so $f_q(p)=2+6p+\frac{11}{2}p^2$. For $\Delta_k=1$ the Newton step $p^N=-\frac{6}{11}$ fits, so $p^*=-\frac6{11}$ with $\lambda=0$. For $\Delta_k=\frac14$ it does not fit, so $p^*=\pm\frac14$. The choice $p=-\frac14$ gives $(11+\lambda)(-\frac14)=-6$, so $\lambda=13\ge0$. The choice $p=\frac14$ gives $\lambda=-35<0$, which is not admissible. Hence $p^*=-\frac14$ with $\lambda=13$.

At $x_k=\frac12$ we have $f(\frac12)=-\frac7{64}$, $f'(\frac12)=-\frac38$, $f''(\frac12)=-\frac14$, so the model $f_q(p)=-\frac7{64}-\frac38p-\frac18p^2$ is a downward parabola. Take $\Delta_k=2$. The value $\lambda=0$ fails semidefiniteness, so $p^*=\pm2$, with $(-\frac14+\lambda)p=\frac38$. For $p=2$ this gives $\lambda=\frac7{16}$ and $f''+\lambda=\frac3{16}\ge0$. For $p=-2$ it gives $\lambda=\frac1{16}$ and $f''+\lambda=-\frac3{16}<0$. The model agrees, with $f_q(2)=-\frac{87}{64}$ and $f_q(-2)=\frac{9}{64}$. The example establishes $p^*=-\frac6{11}$, $p^*=-\frac14$ and $p^*=2$ for the three cases.

**Counterexample.** The case $x_k=\frac12$, $\Delta_k=2$ shows that the semidefiniteness condition cannot be dropped. The point $p=-2$ satisfies $\|p\|\le\Delta_k$, $(H_k+\lambda I)p=-g_k$ with $\lambda=\frac1{16}\ge0$, and $\lambda(\Delta_k-\|p\|)=0$, which are the first-order KKT conditions. Yet $f_q(-2)=\frac9{64}>-\frac{87}{64}=f_q(2)$, so $p=-2$ is not a global minimizer. Without $H_k+\lambda I\succeq0$ the remaining conditions are necessary but not sufficient.

### From Newton to steepest descent

For $\lambda>-\mu_{\min}$ define

$$
p(\lambda)=-(H_k+\lambda I)^{-1}g_k .
$$

If $H_k$ is positive definite, $p(0)=p_k^N$. For large $\lambda$ we have $H_k+\lambda I\approx\lambda I$, so $p(\lambda)\approx-\frac1\lambda g_k$. As $\lambda$ increases, the curve $p(\lambda)$ runs from the Newton step back to $0$ and arrives along $-g_k$. The trust-region step is the point where this curve crosses $\|p\|=\Delta_k$, so as $\Delta_k$ shrinks the step slides from the Newton step towards a short steepest descent step.

**Example.** At some $x_k$ let $f(x_k)=0$, $g_k=(15,8)^T$ and $H_k=\operatorname{diag}(4,1)$. The Newton step is $p^N=(-\frac{15}4,-8)^T$ with $\|p^N\|=\sqrt{1249}/4\approx8.84$. Since $H_k$ is positive definite, $p^N$ with $\lambda=0$ is the trust-region step for every $\Delta_k\ge8.84$. For $\Delta_k=5$ try $\lambda=1$. Then $5p_1=-15$ and $2p_2=-8$, so $p=(-3,-4)^T$ with $\|p\|=5=\Delta_k$, complementarity holds, $\lambda=1\ge0$ and $H_k+I=\operatorname{diag}(5,2)$ is positive definite. By the theorem $p^*=(-3,-4)^T$. Its model value is

$$
f_q(p^*)=15(-3)+8(-4)+\tfrac12(4\cdot9+16)=-45-32+26=-51.
$$

The steepest descent step of the same length is $-\frac5{17}(15,8)^T=(-\frac{75}{17},-\frac{40}{17})^T$, since $\|g_k\|=17$, and

$$
f_q=-\frac{1125+320}{17}+\frac12\cdot\frac{4\cdot5625+1600}{289}=-85+\frac{12050}{289}\approx-43.30 .
$$

The example establishes that $p^*$ lowers the model by $51$, while the steepest descent step of equal length lowers it only by about $43.30$, as the theorem guarantees.

## Updating the radius

Nobody supplies $\Delta_k$ in advance. After each step we compare what $f$ did with what the model promised and set the next radius accordingly. The lecture writes $r_k$ for this ratio and reserves $\rho_l,\rho_u$ for its thresholds.

**Definition.** With $p_k$ the trust-region step at $x_k$, the ratio of actual to predicted reduction is

[[TrustRegionDecision]]

$$
r_k=\frac{f(x_k)-f(x_k+p_k)}{f_q(0)-f_q(p_k)} .
$$

Since $p_k$ minimizes $f_q$ over a ball that contains $0$, the predicted reduction is nonnegative, and when it is positive $r_k$ has the sign of the actual reduction. A value $r_k\approx1$ means the model is good on this ball. A small or negative $r_k$ means the model was wrong somewhere in the ball. A value $r_k>1$ means $f$ decreased more than promised.

**Algorithm.** Trust-region method with $0<\rho_l<\rho_u<1$, usually $\rho_l=\frac14$ and $\rho_u=\frac34$.

1. Choose $x_0$, $\Delta_0>0$ and a tolerance $\varepsilon>0$. Set $k=0$.
2. While $\|g_k\|>\varepsilon$, do the following.
   1. Solve the subproblem at $x_k$ with radius $\Delta_k$ for $p_k$, and compute $r_k$.
   2. If $r_k\le\rho_l$, reject the step. Set $x_{k+1}=x_k$ and $\Delta_{k+1}=\Delta_k/2$.
   3. Otherwise accept, $x_{k+1}=x_k+p_k$. Set $\Delta_{k+1}=2\Delta_k$ if $r_k\ge\rho_u$ and $\|p_k\|=\Delta_k$, and $\Delta_{k+1}=\Delta_k$ in every other case.
   4. Increase $k$.

A rejected point is never visited. We stay at $x_k$ and solve again in the smaller ball. The radius is enlarged only after a step on the boundary, even when $r_k\approx1$. A step strictly inside the ball has $\lambda=0$ and is the Newton step, so the region did not limit it and a larger ball would change nothing. A step on the boundary was limited, and a good ratio there indicates that the model can be trusted further.

**Theorem.** If the sublevel set $S=\{x:f(x)\le f(x_0)\}$ is bounded and $f$, $\nabla f$ and $\nabla^2 f$ are continuous on $S$, then the trust-region iterates satisfy $\lim_{k\to\infty}\|g_k\|=0$ from any $x_0$.

**Proof idea.** The lecture states this result without proof, and the following sketch is an addition. The key ingredient is that the exact subproblem solution decreases the model at least as much as the best point along $-g_k$ in the ball, which gives a predicted reduction bounded below in terms of $\|g_k\|$ and $\Delta_k$. A model error of order $\Delta_k^2$ then forces $r_k\to1$ as $\Delta_k\to0$, so the radius cannot shrink indefinitely while $\|g_k\|$ stays away from zero. Like the backtracking theorem, this guarantees convergence to stationary points, not to minimizers.

**Example.** Let $f(x)=\frac14x^4-\frac12x^2$, $x_0=\frac12$ and $\Delta_0=2$. The model at $\frac12$ is the downward parabola $f_q(p)=-\frac7{64}-\frac38p-\frac18p^2$, and $f_q(\Delta)-f_q(-\Delta)=-\frac34\Delta<0$, so while we stay at $\frac12$ the step is $p_k=\Delta_k$ with predicted reduction $\frac38\Delta_k+\frac18\Delta_k^2$.

For $k=0$ the trial point is $\frac52$. The predicted reduction is $\frac34+\frac12=\frac54$, while $f(\frac52)=\frac{625}{64}-\frac{200}{64}=\frac{425}{64}$, so the actual reduction is $-\frac7{64}-\frac{425}{64}=-\frac{27}4$ and $r_0=-\frac{27}5$. The step is rejected and $\Delta_1=1$.

For $k=1$ the trial point is $\frac32$. The predicted reduction is $\frac12$, while $f(\frac32)=\frac{81}{64}-\frac{72}{64}=\frac9{64}$ gives the actual reduction $-\frac{16}{64}=-\frac14$ and $r_1=-\frac12$. The step is rejected and $\Delta_2=\frac12$.

For $k=2$ the trial point is $1$. The predicted reduction is $\frac3{16}+\frac1{32}=\frac7{32}$, while $f(1)=-\frac14$ gives the actual reduction $-\frac7{64}+\frac{16}{64}=\frac9{64}$, so $r_2=\frac{9}{64}\cdot\frac{32}{7}=\frac9{14}\approx0.64$. Since $\frac14<r_2<\frac34$ the step is accepted with $\Delta_3=\frac12$.

| $k$ | $\Delta_k$ | $p_k$ | $r_k$ | decision |
|---|---|---|---|---|
| 0 | 2 | 2 | $-27/5$ | reject, shrink |
| 1 | 1 | 1 | $-1/2$ | reject, shrink |
| 2 | 1/2 | 1/2 | $9/14$ | accept, keep |

The point $x_3=1$ is the minimizer, since $f'(1)=0$ and $f''(1)=2>0$. The downward model promised ever more decrease to the right while $f$ turns up after $x=1$, so long steps were rejected until the ball was small enough. The example establishes that two rejections and one acceptance take the method from $\frac12$ to the minimizer $1$.

## Solving the subproblem

When the Newton step does not fit, we need the $\lambda>0$ with $\|p(\lambda)\|=\Delta_k$. This is one equation in one unknown.

### The equation in λ

Write $H_k=Q\Lambda Q^T$ with orthonormal eigenvectors $q_i$ and $\Lambda=\operatorname{diag}(\mu_1,\dots,\mu_n)$. Then $H_k+\lambda I=Q(\Lambda+\lambda I)Q^T$, and since $Q$ preserves lengths,

$$
\|p(\lambda)\|^2=\left\|(\Lambda+\lambda I)^{-1}Q^Tg_k\right\|^2=\sum_{i=1}^n\frac{(q_i^Tg_k)^2}{(\mu_i+\lambda)^2},\qquad\lambda>-\mu_{\min}.
$$

For a diagonal Hessian $q_i=e_i$, so the numerators are the squared gradient entries and the $\mu_i$ are the diagonal entries. Each term decreases in $\lambda$, so $\|p(\lambda)\|$ decreases strictly to $0$ as $\lambda\to\infty$ (provided $g_k\ne0$). If $g_k$ has a nonzero component along an eigenvector for $\mu_{\min}$, then $\|p(\lambda)\|\to\infty$ as $\lambda\downarrow-\mu_{\min}$, and there is exactly one root on $\lambda>-\mu_{\min}$. For a positive definite $H_k$ with $\|p_k^N\|>\Delta_k$ the root is a $\lambda>0$, because $\|p(0)\|>\Delta_k$ and the function decreases to $0$.

**Remark.** If $g_k$ is orthogonal to every eigenvector for $\mu_{\min}$, the sum stays bounded as $\lambda\downarrow-\mu_{\min}$ and the equation may have no root in this range. This is the so-called hard case, where the solution has $\lambda=-\mu_{\min}$ and an extra component along that eigenvector. The lecture does not treat it, and we only flag it here.

### Newton's method for λ

For $n=2$ the equation is already a polynomial of degree four, and Newton's method is the natural tool. Near $-\mu_{\min}$ the function $\|p(\lambda)\|$ behaves like $c/(\lambda+\mu_{\min})$, a hyperbola on which Newton's method creeps, while its reciprocal is nearly a straight line. We therefore solve

$$
\phi(\lambda)=\frac1{\Delta_k}-\frac1{\|p(\lambda)\|}=0 .
$$

Differentiating the sum term by term gives $\frac{d}{d\lambda}\|p\|^2=-2\sum_i (q_i^Tg_k)^2/(\mu_i+\lambda)^3$, and with $\frac{d}{d\lambda}\|p\|^2=2\|p\|\frac{d}{d\lambda}\|p\|$,

$$
\phi'(\lambda)=\frac1{\|p\|^2}\frac{d\|p\|}{d\lambda}=-\frac1{\|p\|^3}\sum_{i=1}^n\frac{(q_i^Tg_k)^2}{(\mu_i+\lambda)^3}.
$$

The Newton update $\lambda_{j+1}=\lambda_j-\phi(\lambda_j)/\phi'(\lambda_j)$ becomes

$$
\lambda_{j+1}=\lambda_j+\frac{\|p(\lambda_j)\|^2}{\displaystyle\sum_{i=1}^n\frac{(q_i^Tg_k)^2}{(\mu_i+\lambda_j)^3}}\cdot\frac{\|p(\lambda_j)\|-\Delta_k}{\Delta_k}.
$$

A step that is too long raises $\lambda$, and one that is too short lowers it. For a positive definite Hessian we start at $\lambda_0=0$, where $p(0)=p_k^N$ is known. A practical implementation keeps every $\lambda_j>-\mu_{\min}$, since below that value the shifted matrix has no Cholesky factorization.

**Example.** Let $f(x)=(x_1^4+2x_1^3+24x_1^2)+(x_2^4+12x_2^2)$, $x_0=(2,1)^T$, $\Delta_0=1$, $\rho_l=\frac14$, $\rho_u=\frac34$. Each bracket depends on one variable, so the Hessian is diagonal,

$$
g(x)=\begin{pmatrix}4x_1^3+6x_1^2+48x_1\\4x_2^3+24x_2\end{pmatrix},\qquad
\nabla^2f(x)=\operatorname{diag}\left(12x_1^2+12x_1+48,\ 12x_2^2+24\right).
$$

At $x_0$, $f(x_0)=128+13=141$, $g_0=(152,28)^T$ and $H_0=\operatorname{diag}(120,36)$. The Newton step is $p_0^N=(-\frac{19}{15},-\frac79)^T$ with $\|p_0^N\|=\sqrt{4474/2025}\approx1.4864>1$, so the step lies on the boundary. Here $p(\lambda)=-\left(\frac{152}{120+\lambda},\frac{28}{36+\lambda}\right)^T$ and the sum in the update is $p_1^2/(120+\lambda)+p_2^2/(36+\lambda)$. Starting from $\lambda_0=0$, the first update is

$$
\lambda_1\approx\frac{2.20939}{0.013370+0.016804}\times0.48640\approx35.61 .
$$

Continuing in the same way gives the following run.

| $j$ | $\lambda_j$ | $\Vert p(\lambda_j)\Vert$ |
|---|---|---|
| 0 | 0 | 1.4864 |
| 1 | 35.61 | 1.0521 |
| 2 | 42.59 | 1.0004 |
| 3 | 42.655 | 1.0000 |

The iterates climb to the root from below. With $\lambda\approx42.655$ the step is $p_0=-\left(\frac{152}{162.655},\frac{28}{78.655}\right)^T\approx(-0.9345,-0.3560)^T$. The trial point is $(1.0655,0.6440)^T$ with $f\approx36.104$, and the model value is

$$
f_q(p_0)\approx141-142.044-9.968+\tfrac12(104.795+4.563)\approx43.667 .
$$

Hence $r_0\approx\frac{141-36.104}{141-43.667}=\frac{104.896}{97.333}\approx1.078$. Since $r_0\ge\frac34$ and $\|p_0\|=\Delta_0$, the step is accepted and $\Delta_1=2$. The example establishes that three Newton iterations on $\phi$ give $\lambda\approx42.655$ to the precision shown, and that the resulting step is accepted with a doubled radius.

## The dogleg method

Each Newton iteration on $\phi$ costs a new linear system. The dogleg method avoids $\lambda$ entirely and replaces the curve $p(\lambda)$ by two straight segments. It requires $H=H_k$ positive definite.

**Definition.** The Newton point is $p^N=-H^{-1}g_k$. The Cauchy point is the minimizer of the model along $-g_k$. Since $f_q(-\alpha g_k)=f(x_k)-\alpha g_k^Tg_k+\frac12\alpha^2g_k^THg_k$, setting the derivative to zero gives

$$
p^C=-\frac{g_k^Tg_k}{g_k^THg_k}\,g_k .
$$

The dogleg path runs from $0$ to $p^C$ and then to $p^N$. The lecture states without proof that along this path $\|p\|$ increases and $f_q$ decreases, so the path leaves the ball at most once and its exit point is the best point of the path in the ball.

**Algorithm.** Dogleg step.

1. If $\|p^N\|\le\Delta_k$, take $p^N$.
2. If $\|p^C\|\ge\Delta_k$, take $-\Delta_k\,g_k/\|g_k\|$.
3. Otherwise take $p^C+\tau(p^N-p^C)$, where $\tau\in(0,1)$ is the positive root of $\|p^C\|^2+2\tau\,p^{C\,T}(p^N-p^C)+\tau^2\|p^N-p^C\|^2=\Delta_k^2$.

Both corners are cheap. The Cauchy point needs two products, and the Newton point needs the one Cholesky factorization that Newton's method needs anyway. The dogleg step is an approximation. It minimizes $f_q$ over the path, not over the whole ball, so in general it is not the exact subproblem solution.

**Example.** Take the same $f$ at $x_0=(1,1)^T$ with $\Delta_0=1$. Here $f(x_0)=27+13=40$, $g_0=(58,28)^T$ and $H=\operatorname{diag}(72,36)$. The Newton point is $p^N=(-\frac{29}{36},-\frac79)^T\approx(-0.8056,-0.7778)^T$ with length $\approx1.1198$. Solving the equation in $\lambda$ as above gives $\lambda\approx5.926$, the exact step $p_0\approx(-0.7443,-0.6678)^T$ and $f_q(p_0)\approx6.103$.

For the Cauchy point, $g_0^Tg_0=3364+784=4148$ and $g_0^THg_0=72\cdot3364+36\cdot784=270432$, so $\alpha=4148/270432\approx0.0153384$ and $p^C\approx(-0.88963,-0.42948)^T$ with $\|p^C\|\approx0.98787$. Since $\|p^C\|<1<\|p^N\|$, the second segment leaves the ball. With $p^N-p^C\approx(0.08407,-0.34830)^T$ the quadratic in $\tau$ is

$$
0.12838\,\tau^2+0.14960\,\tau+0.97589-1=0,\qquad \tau\approx\frac{-0.14960+0.18644}{0.25676}\approx0.1435 .
$$

The dogleg step is $p^C+0.1435(p^N-p^C)\approx(-0.8776,-0.4795)^T$, where

$$
f_q\approx40-50.901-13.426+\tfrac12(55.453+8.277)\approx7.538 .
$$

The dogleg step lowers the model by $32.462$ and the exact step by $33.897$, about $96\%$ of the best decrease, with no equation in $\lambda$ solved. At the trial point $(0.1224,0.5205)^T$ we get $f\approx3.688$, so $r_0\approx\frac{40-3.688}{40-7.538}\approx1.119$. The step ends on the boundary, so it is accepted with $\Delta_1=2$, the same decision the exact step produces (the exact step gives $f\approx2.943$ and $r_0\approx1.093$). The example establishes that the dogleg step nearly matches the exact trust-region step at a fraction of the cost.

The next chapter, [Gauss-Newton and Levenberg-Marquardt](/notes/nonlinear-least-squares/), applies the shifted system $(J^TJ+\lambda I)p=-J^TF$ to nonlinear least squares, where it turns out to be exactly a trust-region step.
