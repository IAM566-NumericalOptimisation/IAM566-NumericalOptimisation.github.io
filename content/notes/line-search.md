---
title: Line Search
code: "9"
order: 11
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/9%20-%20Line%20Search.pdf
---

Every method in this course moves from $x_k$ to $x_{k+1}=x_k+\alpha_kd_k$, a direction followed by a distance. A descent direction promises a decrease only for sufficiently short steps, so the step length decides whether an iteration actually makes progress. This chapter answers how far to move along a given direction. It covers exact line search, the Armijo, Goldstein and Wolfe conditions that describe acceptable inexact steps, backtracking as a way of finding one, and a convergence theorem for the resulting algorithm. It uses descent directions from [Level Curves and Descent](/notes/level-curves/), optimality conditions from [Optimality Conditions](/notes/optimality/), and the convergence vocabulary of [Newton's Method](/notes/newton/). Following the lecture, the search direction is written $d_k$ (the $p_k$ of earlier chapters), and the line search constants are $\mu$ and $\eta$ (often written $c_1$ and $c_2$ elsewhere).

## The generic descent algorithm

Let $f:\mathbb R^n\to\mathbb R$ be differentiable. All we ask from one iteration is that $f$ goes down.

**Algorithm.** Initialize $x_0$ and $k=0$.

1. While a stopping condition fails at $x_k$, find $x_{k+1}$ with $f(x_{k+1})<f(x_k)$ and set $k\leftarrow k+1$.
2. Output $x_k$, an approximate stationary point and therefore only a candidate for a local minimizer.

The output is only a candidate because a stationary point can be a saddle, and only second-order information can tell more. The main work is step 1, which we split into a direction and a distance,

$$
x_{k+1}=x_k+\alpha_kd_k,\qquad d_k\in D_k=\{d\in\mathbb R^n:\nabla f(x_k)^Td<0\},\qquad \alpha_k>0.
$$

The set $D_k$ of descent directions consists of all directions making an angle greater than $90^\circ$ with $\nabla f(x_k)$. Searching for a good $\alpha_k$ along the ray $x_k+\alpha d_k$ is the line search.

For $f(x)=x_1^2+4x_2^2$ from $x_k=(4,1)^T$ with $d_k=-\nabla f(x_k)$ and $\alpha_k=1/5$ (the exact step computed below), the iterates are $(4,1)^T$, $(12/5,-3/5)^T$ and $(36/25,9/25)^T$, with values $20$, $36/5$ and $324/125\approx2.59$. Each step is perpendicular to the level curve at its start and ends where the line touches a smaller ellipse. Since $x_{k+2}=(9/25)x_k$, the same zigzag repeats at a smaller scale and never reaches $x^*=0$.

## Stopping conditions

Write $g=\nabla f$ and $H=\nabla^2f$. The ideal test is $g(x_k)=0$ with $H(x_k)$ positive definite, the second-order sufficient condition, which certifies a strict local minimizer. In floating point the gradient is never exactly zero, so in practice one tests $\|g(x_k)\|\le\varepsilon_{\text{tol}}$ with $H(x_k)$ positive definite. The cheaper tests each have a weakness. Here $\varepsilon>0$ is a chosen tolerance.

1. $\|g(x_k)\|\le\varepsilon$. The gradient scales with $f$, so replacing $f$ by $1000f$ makes the same point fail the test.
2. $\|g(x_k)\|\le\varepsilon(1+|f(x_k)|)$. The tolerance grows with $|f|$, and the $1$ keeps it at least $\varepsilon$ when $f(x_k)\approx0$.
3. $(f(x_k)-f(x_{k+1}))/|f(x_k)|\le\varepsilon$. No gradient is needed, but a method that takes small steps also makes small changes far from $x^*$, and the division fails when $f(x_k)\approx0$.

**Example.** Let $f(x)=(x-2)^2+1$, iterates $x_k=2+2^{-k}$ and $\varepsilon=1/100$. Then $f'(x_k)=2^{1-k}$ and $f(x_k)=1+4^{-k}$. Test 1 reads $2^{k-1}\ge100$, which first holds at $k=8$. Test 2 compares $2^{1-k}$ with $(2+4^{-k})/100$. At $k=6$ the left side $1/32$ exceeds the right side, and at $k=7$ the left side $1/64$ is below $1/50$, so it first holds at $k=7$. Test 3 computes $f(x_k)-f(x_{k+1})=3/4^{k+1}$ and the ratio $3/(4(4^k+1))$, which is at most $1/100$ exactly when $4^k\ge74$, first at $k=4$. At $x_4=2+1/16$ the slope is still $1/8$, more than ten times the tolerance of test 1. This establishes that the relative-change test can stop a slow walk much too early.

**Example.** Let $f(x)=x_1^3-3x_1+x_2^2$, $x_0=(-1,2)^T$, $d_k=-\nabla f(x_k)$ and the fixed step $\alpha_k=1/4$. The gradient is $(3x_1^2-3,\,2x_2)^T$, whose first entry vanishes on the line $x_1=-1$. The walk never leaves that line and halves $x_2$ at each step, so $x_k=(-1,2/2^k)^T$ and $f(x_k)=2+4/4^k$ decreases strictly. The limit $\hat x=(-1,0)^T$ is stationary, but $\nabla^2f(\hat x)=\operatorname{diag}(-6,2)$ is indefinite, and indeed $f(-1+t,0)=2-t^2(3-t)<2$ for $t<3$, $t\ne0$. This establishes that a strictly decreasing descent walk can converge to a saddle point, which is why the Hessian must be checked at the output.

## Exact line search

On the ray from $x_k$ along $d_k$, $f$ depends on one number,

$$
\phi(\alpha)=f(x_k+\alpha d_k),\qquad \phi(0)=f(x_k).
$$

**Definition.** The exact line search chooses $\alpha_k\in\arg\min_{\alpha>0}\phi(\alpha)$, provided a minimizer exists.

Writing $y_i(\alpha)=x_{k,i}+\alpha d_{k,i}$ and applying the chain rule,

$$
\phi'(\alpha)=\sum_{i=1}^n\frac{\partial f}{\partial x_i}(x_k+\alpha d_k)\,d_{k,i}=\nabla f(x_k+\alpha d_k)^Td_k.
$$

At $\alpha=0$ this gives $\phi'(0)=\nabla f(x_k)^Td_k<0$, so $\phi$ always starts downhill along a descent direction.

**Proposition.** Let $f$ be differentiable. If the exact step $\alpha_k$ is a minimizer of $\phi$ on the open interval $(0,\infty)$, then $\nabla f(x_{k+1})^Td_k=0$.

**Proof.** An interior minimizer of the differentiable function $\phi$ satisfies $\phi'(\alpha_k)=0$, and the slope formula gives $\phi'(\alpha_k)=\nabla f(x_k+\alpha_kd_k)^Td_k=\nabla f(x_{k+1})^Td_k$. ∎

The new gradient is perpendicular to the old direction, so the line of $d_k$ is tangent to the level curve through $x_{k+1}$. For steepest descent $d_{k+1}=-\nabla f(x_{k+1})$, every step turns by $90^\circ$, which explains the zigzag. The hypothesis matters. If $\phi$ decreases forever, as for $f(x)=e^{x}$ along $d=-1$, there is no exact step at all.

For $f(x)=x_1^2+x_2^2$, $x_0=(1,1)^T$ and $d_0=-\nabla f(x_0)=(-2,-2)^T$, one finds $\phi(\alpha)=2(1-2\alpha)^2$ and $\phi'(\alpha)=-8(1-2\alpha)$, which agrees with $\nabla f(x_0+\alpha d_0)^Td_0$. The exact step is $\alpha_0=1/2$, and $x_1=(0,0)^T$ is the minimizer. On circles $-\nabla f$ points at the centre, and on ellipses it does not.

## Exact step for a quadratic

Let $f(x)=\tfrac12x^THx+c^Tx+d$ with $H$ symmetric and $g_k=Hx_k+c$. Then

$$
\phi'(\alpha)=(H(x_k+\alpha d_k)+c)^Td_k=g_k^Td_k+\alpha\,d_k^THd_k.
$$

If $d_k^THd_k>0$, which holds for every $d_k\ne0$ when $H\succ0$, then $\phi$ is an upward parabola with minimizer

$$
\alpha_k=-\frac{g_k^Td_k}{d_k^THd_k},\qquad\text{and for } d_k=-g_k,\qquad \alpha_k=\frac{g_k^Tg_k}{g_k^THg_k}.
$$

The numerator $-g_k^Td_k$ is positive for a descent direction, so $\alpha_k>0$. For the form $\tfrac12x^TQx-c^Tx$ the same formula holds with $Q$ in place of $H$ and $g_k=Qx_k-c$.

**Example.** Let $f(x)=x_1^2+x_1x_2+x_2^2-3x_1$, so $Q$ has rows $(2,1)$ and $(1,2)$ and $c=(3,0)^T$. Since $2>0$ and $\det Q=3>0$, $Q\succ0$, and $Qx=c$ gives $x^*=(2,-1)^T$ with $f(x^*)=-3$. From $x_0=(0,0)^T$, $g_0=(-3,0)^T$, $g_0^Tg_0=9$, $Qg_0=(-6,-3)^T$ and $g_0^TQg_0=18$, so $\alpha_0=1/2$. Directly, $\phi(\alpha)=9\alpha^2-9\alpha$ has its minimum at $\alpha=1/2$ as well. Then $x_1=(3/2,0)^T$ with $f(x_1)=-9/4$. Next $g_1=(0,3/2)^T$, $g_1^Tg_1=9/4$, $Qg_1=(3/2,3)^T$ and $g_1^TQg_1=9/2$, so $\alpha_1=1/2$ and $x_2=(3/2,-3/4)^T$ with $f(x_2)=-45/16$. The check $\nabla f(x_1)^Td_0=0\cdot3+\tfrac32\cdot0=0$ confirms the right-angle turn. The gaps $f(x_k)-f(x^*)$ are $3$, $3/4$ and $3/16$. This establishes that on this quadratic each exact steepest descent step removes exactly three quarters of the remaining gap.

For a general $f$, solving $\phi'(\alpha)=0$ is a root-finding problem of its own at every iteration, requiring an inner method such as bisection or Newton's method. That cost motivates inexact line searches, which accept any step that is good enough.

## Decrease alone is not sufficient

The first idea is to accept any $\alpha_k$ with $f(x_k+\alpha_kd_k)<f(x_k)$. This can stall before a minimizer, with steps that are too long or too short.

**Counterexample.** Let $f(x)=x^2$ with $x^*=0$. In one variable $d_k$ is a descent direction when $f'(x_k)d_k<0$.

1. Let $x_k=(-1)^k(1+2^{-k})$ and $d_k=(-1)^{k+1}$. Then $f'(x_k)d_k=-2(1+2^{-k})<0$, $f(x_k)=(1+2^{-k})^2$ decreases strictly, and $\alpha_k=(x_{k+1}-x_k)/d_k=2+3/2^{k+1}\ge2$. The values tend to $1$ while the walk bounces between neighbourhoods of $-1$ and $1$. The steps are too long.
2. Let $x_k=1+2^{-k}$ and $d_k=-1$. Again every $d_k$ is a descent direction and $f(x_k)=(1+2^{-k})^2$ decreases strictly, but $\alpha_k=2^{-(k+1)}$ and the total length $\sum_k\alpha_k=1$ never gets past $x=1$, where $f'(1)=2\ne0$. The steps are too short.

Both walks start at $x_0=2$ with $d_0=-1$ and pass through the same values, and neither reaches the minimizer. This establishes that strict decrease at every step does not imply convergence to a stationary point.

## Requirements on the direction

The lecture puts two requirements on the step length (sufficient decrease and not too small) and two on the direction. A direction almost perpendicular to $\nabla f(x_k)$ is still a descent direction, but $f$ hardly falls along it. Let $\theta_k$ be the angle between $d_k$ and $-\nabla f(x_k)$. For fixed $\varepsilon>0$ and $\lambda>0$, the sufficient descent condition and the gradient related condition are

$$
\cos\theta_k=-\frac{\nabla f(x_k)^Td_k}{\|d_k\|\,\|\nabla f(x_k)\|}\ge\varepsilon,\qquad
\|d_k\|\ge\lambda\|\nabla f(x_k)\|.
$$

The first keeps the angle below $90^\circ$ by a fixed margin, uniformly in $k$. The second prevents the direction from becoming short while the gradient is still large. Steepest descent has $\cos\theta_k=1$ and $\lambda=1$. At $x_k=(4,1)^T$ for $x_1^2+4x_2^2$, where $\nabla f=(8,8)^T$, the direction $(-1,0)^T$ has $\cos\theta_k=1/\sqrt2$ but length $1<\lambda\|\nabla f\|=8\sqrt2/10$ for $\lambda=1/10$, while $(-1,1)^T$ has $\cos\theta_k=0$ and is not even a descent direction. The two conditions ask different things.

**Counterexample.** Write $\nabla f(x_k)=(g_1,g_2)^T\ne0$ and take $d_k=(-g_1-kg_2,\,-g_2+kg_1)^T$, the negative gradient plus $k$ times the gradient rotated by $90^\circ$. Then $\nabla f(x_k)^Td_k=-\|\nabla f(x_k)\|^2<0$ and $\|d_k\|=\sqrt{1+k^2}\,\|\nabla f(x_k)\|$, so every $d_k$ is a descent direction and gradient related with $\lambda=1$. But $\cos\theta_k=1/\sqrt{1+k^2}\to0$, so no fixed $\varepsilon>0$ works. With $\varepsilon=1/10$ the condition holds for $k\le9$ and fails from $k=10$ on. This establishes that being a descent direction at every step, even with gradient-related length, does not give sufficient descent.

## The Armijo condition

Along the line, the tangent of $\phi$ at $0$ is $t(\alpha)=f(x_k)+\alpha\nabla f(x_k)^Td_k$, and $f(x_k)-t(\alpha)$ is the decrease that the initial slope promises. Asking for $\phi(\alpha)\le t(\alpha)$ is too much, since for convex $\phi$ the tangent lies below the graph. So we tilt the tangent up by a factor $0<\mu<1$,

$$
\phi_\mu(\alpha)=f(x_k)+\mu\alpha\nabla f(x_k)^Td_k.
$$

**Definition.** A step length $\alpha>0$ satisfies the Armijo condition if

$$
f(x_k+\alpha d_k)\le f(x_k)+\mu\alpha\nabla f(x_k)^Td_k,\qquad 0<\mu<1.
$$

Equivalently, the actual decrease is at least the fraction $\mu$ of the promised decrease $\alpha|\nabla f(x_k)^Td_k|$. This is the sufficient decrease condition. With $\mu=0$ it reduces to plain decrease, and with $\mu=1$ it asks for the whole tangent. In practice $\mu$ is fixed once, small and usually below $1/2$.

**Proposition.** If $f$ is differentiable and $\nabla f(x_k)^Td_k<0$, then every sufficiently small $\alpha>0$ satisfies the Armijo condition.

**Proof.** Differentiability gives $\phi(\alpha)=\phi(0)+\alpha\phi'(0)+o(\alpha)$. Hence $\phi_\mu(\alpha)-\phi(\alpha)=(\mu-1)\alpha\phi'(0)-o(\alpha)=\alpha\big((1-\mu)|\phi'(0)|-o(\alpha)/\alpha\big)$, which is positive for small $\alpha>0$ because $(1-\mu)|\phi'(0)|>0$. ∎

Far out, $\phi$ may climb while $\phi_\mu$ keeps falling, so Armijo rules out steps that are too long. For nonconvex $\phi$ the accepted set can consist of several intervals.

**Example.** For $f(x)=x_1^2+x_2^2$, $x_0=(1,1)^T$, $d_0=(-2,-2)^T$ we have $f(x_0)=2$, $\nabla f(x_0)^Td_0=-8$, so $\phi_\mu(\alpha)=2-8\mu\alpha$. The condition $2-8\alpha+8\alpha^2\le2-8\mu\alpha$ becomes $8\alpha(\alpha-1+\mu)\le0$, that is $0<\alpha\le1-\mu$. With $\mu=1/4$ the interval is $(0,3/4]$, which contains the exact step $1/2$, and at $\alpha=3/4$ both sides equal $1/2$. For $f(x)=x^2$, $x_0=2$, $d_0=-1$ and $\mu=1/4$, the condition $(2-\alpha)^2\le4-\alpha$ gives $0<\alpha\le3$, so the long first step $7/2$ of the walk above fails while the short first step $1/2$ passes. This establishes that Armijo rejects the overshooting walk but not the creeping one.

## The Goldstein condition

Armijo accepts every small step. The Goldstein condition adds a second, steeper line through $(0,f(x_k))$, with $\mu<\eta<1$,

$$
\phi_\eta(\alpha)=f(x_k)+\eta\alpha\nabla f(x_k)^Td_k.
$$

Near $0$ the graph of $\phi$ follows the tangent, which is steeper than $\phi_\eta$, so $\phi$ starts below $\phi_\eta$. A step at which $\phi$ has not yet climbed above $\phi_\eta$ counts as too small.

**Definition.** A step length $\alpha>0$ satisfies the Goldstein condition if

$$
f(x_k)+\eta\alpha\nabla f(x_k)^Td_k\le f(x_k+\alpha d_k)\le f(x_k)+\mu\alpha\nabla f(x_k)^Td_k,\qquad 0<\mu<\eta<1.
$$

The right inequality is Armijo. The requirement $\mu<\eta$ makes $\phi_\eta$ the lower line, so that something fits between them. For $x_1^2+x_2^2$ as above, the left inequality becomes $8\alpha(\alpha-1+\eta)\ge0$, so the Goldstein interval is $1-\eta\le\alpha\le1-\mu$. With $\mu=1/4$, $\eta=3/4$ it is $[1/4,3/4]$, centred on the exact step. For $x^2$ from $x_0=2$ with $\eta=3/4$, the left inequality $(2-\alpha)^2\ge4-3\alpha$ gives $\alpha\ge1$, so Goldstein holds on $[1,3]$ and rejects both first steps of the two walks, $7/2$ by its right side and $1/2$ by its left side.

## The Wolfe conditions

Instead of values, the curvature condition looks at slopes. If the slope at $\alpha$ is still almost as steep as at $0$, $f$ is still falling fast and we should go further. So we require

$$
\nabla f(x_k+\alpha d_k)^Td_k\ge\eta\,\nabla f(x_k)^Td_k,\qquad\text{that is}\qquad \phi'(\alpha)\ge\eta\,\phi'(0).
$$

Since $\phi'(0)<\eta\phi'(0)$, very small steps fail it.

**Definition.** A step length $\alpha>0$ satisfies the Wolfe conditions if it satisfies the Armijo condition and the curvature condition, with $0<\mu<\eta<1$.

For $x_1^2+x_2^2$ the curvature condition $-8(1-2\alpha)\ge-8\eta$ gives $\alpha\ge(1-\eta)/2$, so the Wolfe conditions hold on $(1-\eta)/2\le\alpha\le1-\mu$, which is $[1/8,3/4]$ for $\mu=1/4$, $\eta=3/4$.

**Counterexample.** Armijo does not imply Wolfe. With the same data, $\alpha=1/16$ satisfies Armijo because $1/16\le3/4$, but $\phi'(1/16)=-8\cdot\tfrac78=-7<-6=\eta\phi'(0)$, so the curvature condition fails.

**Remark.** The curvature condition has a consequence used later in [Quasi-Newton Methods](/notes/quasi-newton/). This remark is not part of the lecture. With $s_k=\alpha_kd_k$ and $y_k=\nabla f(x_{k+1})-\nabla f(x_k)$, the curvature condition gives $s_k^Ty_k=\alpha_k(\phi'(\alpha_k)-\phi'(0))\ge\alpha_k(\eta-1)\phi'(0)>0$.

## The strong Wolfe conditions

The curvature condition puts no upper bound on the slope. Past the bottom of a dip, every $\alpha$ passes it however steeply $\phi$ climbs, and only Armijo stops us further out. The two-sided Wolfe condition also bounds a positive slope,

$$
|\phi'(\alpha)|\le\eta\,|\phi'(0)|,\qquad\text{equivalently}\qquad \eta\phi'(0)\le\phi'(\alpha)\le-\eta\phi'(0).
$$

The left half is the curvature condition again, also called the one-sided Wolfe condition. The accepted steps sit near points where $\phi'=0$.

**Definition.** A step length satisfies the strong Wolfe conditions (in the terminology of Nocedal and Wright) if it satisfies the Armijo condition and the two-sided Wolfe condition, with $0<\mu<\eta<1$.

[[LineSearchConditions]]

Armijo stays in the definition because $\phi'$ also vanishes on top of a hump, possibly above $f(x_k)$, so the two-sided condition alone does not even promise a decrease.

**Example.** For $x_1^2+x_2^2$ the two-sided condition is $|1-2\alpha|\le\eta$, that is $(1-\eta)/2\le\alpha\le(1+\eta)/2$, an interval of half-width $\eta/2$ around the exact step. With Armijo the strong Wolfe conditions hold on $(1-\eta)/2\le\alpha\le\min\{(1+\eta)/2,\,1-\mu\}$. For $\mu=1/4$, $\eta=3/4$ the Armijo end $3/4$ is smaller than $7/8$, so the interval is again $[1/8,3/4]$. For $\mu=1/10$, $\eta=1/2$ the Wolfe interval is $[1/4,9/10]$, while the strong Wolfe interval is $[1/4,3/4]$. At $\alpha=9/10$ the slope is $\phi'(9/10)=32/5>4=\eta|\phi'(0)|$. This establishes that the step $9/10$ satisfies the Wolfe conditions but is rejected by the strong Wolfe conditions.

**Proposition.** Let $\phi(\alpha)=\phi(0)+\phi'(0)\alpha+\tfrac12a\alpha^2$ with $\phi'(0)<0<a$, as for a quadratic $f$ with $H\succ0$ and $a=d_k^THd_k$, and let $\alpha^*=-\phi'(0)/a$ be the exact step. Then Armijo holds exactly for $0<\alpha\le2(1-\mu)\alpha^*$, Goldstein for $2(1-\eta)\alpha^*\le\alpha\le2(1-\mu)\alpha^*$, and Wolfe for $(1-\eta)\alpha^*\le\alpha\le2(1-\mu)\alpha^*$.

**Proof.** Armijo reads $\tfrac12a\alpha^2\le(\mu-1)\phi'(0)\alpha$. Dividing by $\tfrac12a\alpha>0$ gives $\alpha\le2(1-\mu)(-\phi'(0)/a)=2(1-\mu)\alpha^*$. The left Goldstein inequality is the same computation with $\eta$ for $\mu$ and the inequality reversed. The curvature condition reads $\phi'(0)+a\alpha\ge\eta\phi'(0)$, that is $\alpha\ge(1-\eta)\alpha^*$. ∎

Consequently the exact step of a parabola satisfies Armijo if and only if $\mu\le1/2$, which is one more reason to keep $\mu$ below $1/2$. It satisfies Goldstein if and only if in addition $\eta\ge1/2$, while the curvature condition holds at $\alpha^*$ for every $\eta$, since $\phi'(\alpha^*)=0\ge\eta\phi'(0)$. One also finds $\phi(\alpha^*)=\phi(0)+\tfrac12\alpha^*\phi'(0)$, so the exact step obtains exactly half of the decrease the tangent promises at $\alpha^*$. For $x_1^2+x_2^2$ above, $a=16$, $\alpha^*=1/2$ and these formulas reproduce the intervals found directly.

## Backtracking

On a real problem $\phi$ is known only through evaluations of $f$ and $\nabla f$, so we test a few trial steps and stop at a good one.

**Algorithm.** Choose $\hat\alpha>0$ and $\rho\in(0,1)$, usually $\hat\alpha=1$ and $\rho=1/2$, and set $\alpha=\hat\alpha$.

1. While $f(x_k+\alpha d_k)>f(x_k)+\mu\alpha\nabla f(x_k)^Td_k$, set $\alpha\leftarrow\rho\alpha$.
2. Output $\alpha_k=\alpha$.

The loop terminates by the proposition in the Armijo section, since sufficiently small steps pass. The first trial is $\alpha=1$ because of Newton's method, whose natural step is the full step, and near the solution we want that step to be accepted so that quadratic convergence is kept.

The trials $1,\tfrac12,\tfrac14,\dots$ are tested from the largest down, and the first that passes is taken. Armijo alone accepts arbitrarily small steps, but taking the first passing trial guards against them. If $\alpha_k<1$, the step $2\alpha_k$ failed. When the Armijo set is a single interval starting at $0$, as for a parabola, its right end then lies in $[\alpha_k,2\alpha_k)$, so we lose less than half of the longest acceptable step.

**Example.** Let $f(x)=x_1^2+4x_2^2$, $x_0=(4,1)^T$, $d_0=-\nabla f(x_0)=(-8,-8)^T$, $\mu=1/4$, $\hat\alpha=1$, $\rho=1/2$. Here $f(x_0)=20$ and $\nabla f(x_0)^Td_0=-128$, so the Armijo threshold is $20-32\alpha$, and $x_0+\alpha d_0=(4-8\alpha,1-8\alpha)^T$.

$$
\begin{array}{c|c|c|c|c}
\alpha & x_0+\alpha d_0 & f & 20-32\alpha & \\ \hline
1 & (-4,-7) & 212 & -12 & \text{fail}\\
1/2 & (0,-3) & 36 & 4 & \text{fail}\\
1/4 & (2,-1) & 8 & 12 & \text{pass}
\end{array}
$$

So $\alpha_0=1/4$ and $x_1=(2,-1)^T$. Directly, $\phi(\alpha)=20-128\alpha+320\alpha^2$, and the Armijo condition $32\alpha(10\alpha-3)\le0$ holds exactly for $0<\alpha\le3/10$, whose right end lies between $\alpha_0=1/4$ and $2\alpha_0=1/2$. The exact step $1/5$ would give $f=36/5$, a decrease of $64/5$, while backtracking gives a decrease of $12=60/5$. This establishes that three trials obtained $15/16$ of the best possible decrease on this line without solving $\phi'(\alpha)=0$.

## Convergence of backtracking line search

**Theorem.** Let $x_{k+1}=x_k+\alpha_kd_k$ and assume the following.

1. The level set $S=\{x:f(x)\le f(x_0)\}$ is bounded.
2. $\nabla f$ is Lipschitz continuous on $\mathbb R^n$, $\|\nabla f(x)-\nabla f(y)\|\le L\|x-y\|$ with $0<L<\infty$.
3. The directions satisfy sufficient descent, $\cos\theta_k\ge\varepsilon>0$.
4. The directions are gradient related and bounded, $\lambda\|\nabla f(x_k)\|\le\|d_k\|\le M$.
5. $\alpha_k$ is the first element of $\{1,\tfrac12,\tfrac14,\dots\}$ that satisfies Armijo with $0<\mu<1$.

Then $\lim_{k\to\infty}\|\nabla f(x_k)\|=0$.

The lecture states this without proof. The following standard argument is a supplement. Only assumptions 1 and 2 concern $f$, and the method is designed so that 3 to 5 hold.

**Proof idea.** Since $f$ decreases, all iterates lie in $S$, and a continuous function on the compact set $S$ is bounded below. Assumption 2 gives $\phi(t)\le\phi(0)+t\phi'(0)+\tfrac L2t^2\|d_k\|^2$ by integrating $\phi'(t)-\phi'(0)\le Lt\|d_k\|^2$. If $\alpha_k=1$, Armijo gives a decrease of at least $\mu|\phi'(0)|=\mu\cos\theta_k\|\nabla f(x_k)\|\,\|d_k\|\ge\mu\varepsilon\lambda\|\nabla f(x_k)\|^2$. If $\alpha_k<1$, the step $2\alpha_k$ failed Armijo, and combining this with the bound on $\phi$ gives $\alpha_k>(1-\mu)|\phi'(0)|/(L\|d_k\|^2)$. The decrease is then at least $\mu(1-\mu)\phi'(0)^2/(L\|d_k\|^2)\ge\mu(1-\mu)\varepsilon^2\|\nabla f(x_k)\|^2/L$. In both cases $f(x_k)-f(x_{k+1})\ge c\|\nabla f(x_k)\|^2$ with $c>0$ independent of $k$. Summing, $c\sum_k\|\nabla f(x_k)\|^2\le f(x_0)-\inf_S f<\infty$, so $\|\nabla f(x_k)\|\to0$. The upper bound $M$ is not needed in this argument.

The theorem does not say that $x_k$ converges, nor that a limit is a minimizer. Only the gradient tends to zero. For $f(x)=x_1^2+4x_2^2$ with steepest descent and backtracking ($\mu=1/4$) from $(4,1)^T$, all assumptions hold. The level set $x_1^2+4x_2^2\le20$ lies in the disc of radius $2\sqrt5$, $L=8$ works since $\|(2z_1,8z_2)\|\le8\|z\|$, $\cos\theta_k=1$, $\lambda=1$ and $M=16\sqrt5$. Moreover $\|\nabla f(x)\|\ge2\|x\|$, so here the theorem even gives $x_k\to0=x^*$.

When the Wolfe conditions are wanted, halving alone is not enough, because the curvature condition fails for steps that are too short. If a trial passes Armijo but fails the curvature condition, longer steps $1,2,4,\dots$ are tried. Suppose $\phi'(\alpha)<\eta\phi'(0)<0$ and the next trial $\bar\alpha=2\alpha$ satisfies $\phi(\bar\alpha)\ge\phi(\alpha)$. The mean value theorem gives $\xi\in(\alpha,\bar\alpha)$ with $\phi'(\xi)\ge0$, so $\phi'$ has a zero in $[\alpha,\bar\alpha]$ and the interval contains steps satisfying the two-sided condition. One then searches inside it. Nocedal and Wright call the two stages bracketing and zoom. Near a minimizer with $\nabla^2f\succ0$ one has $\phi''(\alpha)=d_k^T\nabla^2f(x_k+\alpha d_k)d_k>0$, so this convex picture is the common case.

The next chapter, [Steepest Descent](/notes/steepest-descent/), fixes the direction $d_k=-\nabla f(x_k)$ and measures how its convergence depends on the conditioning of the Hessian.
