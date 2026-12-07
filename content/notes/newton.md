---
title: Newton's Method
code: "8"
order: 10
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/8%20-%20Newton%27s%20Method.pdf
---

A minimizer of a $C^1$ function on $\mathbb R^n$ is a stationary point, but the equation $\nabla f(x)=0$ can rarely be solved by hand. Already $f(x)=x_1^2+x_2^2+e^{x_1+x_2}$ leads to $2x_1+e^{x_1+x_2}=0$ and $2x_2+e^{x_1+x_2}=0$, which no algebraic manipulation solves. This chapter builds iterative methods that produce a sequence $x_0,x_1,x_2,\dots$ closing in on a stationary point, and it measures how fast they do so. It uses the first-order necessary condition from [Optimality Conditions](/notes/optimality/), Taylor expansions and Jacobians from [Calculus](/notes/calculus/), the Hessian test from [Convex Functions](/notes/convex-functions/), and the quadratic approximation from [Level Curves and Descent](/notes/level-curves/). Vectors carry no arrows here, unlike in the lecture.

## Bisection

Numerical methods for stationary points come in three kinds. Derivative-free methods use only values of $f$ (golden section search, Nelder–Mead). Derivative-based methods use $f'$ and possibly $f''$, or $\nabla f$ and $\nabla^2 f$ in $\mathbb R^n$ (bisection, Newton's method). Inexact methods work with approximate derivatives or approximate steps (finite-difference and inexact Newton methods). The course treats the derivative-based ones.

The simplest derivative-based method works in one variable and uses nothing but the sign of $f'$. Let $f\in C^1[a_1,b_1]$ with

$$
f'(a_1)<0<f'(b_1).
$$

Since $f'$ is continuous, the intermediate value theorem gives a stationary point $x^*\in(a_1,b_1)$. Cut the interval at its midpoint $c_k$. If $f'(c_k)>0$, the sign change lies in $[a_k,c_k]$ and we keep that half. Otherwise we keep $[c_k,b_k]$. The new interval again satisfies $f'(a_{k+1})\le0<f'(b_{k+1})$, so it still contains a stationary point, and it is half as long.

**Algorithm.** Given $[a_1,b_1]$ with $f'(a_1)<0<f'(b_1)$ and a final length $\ell>0$, choose the number of steps $n$.

1. For $k=1,\dots,n$, set $c_k=\tfrac12(a_k+b_k)$. If $f'(c_k)>0$, set $a_{k+1}=a_k$, $b_{k+1}=c_k$. Otherwise set $a_{k+1}=c_k$, $b_{k+1}=b_k$.
2. Output the midpoint $c_{n+1}=\tfrac12(a_{n+1}+b_{n+1})$.

The output is a midpoint because $x^*$ may lie anywhere in $[a_{n+1},b_{n+1}]$, and the midpoint is at most $\ell/2$ from every point of that interval.

After $k$ halvings the interval has length $b_{k+1}-a_{k+1}=(b_1-a_1)/2^k$. Requiring the final length to be at most $\ell$ gives

$$
\frac{b_1-a_1}{2^n}\le\ell
\iff
n\ge\log_2\frac{b_1-a_1}{\ell},
$$

and we take the smallest such integer. The count does not depend on $f$, and each step costs one evaluation of $f'$. A common slip is to forget that the output error is $\ell/2$, not $\ell$. An output accuracy $\delta$ requires $\ell=2\delta$.

**Example.** Let $f(x)=\tfrac13x^3-2x$ on $[0,2]$ with $\ell=1/8$. Here $f'(x)=x^2-2$, so $f'(0)=-2<0<2=f'(2)$ and the method can start. The step count is $n\ge\log_2(2/(1/8))=\log_2 16=4$. The run is

$$
\begin{array}{c|c|c|c|c|c}
k & a_k & b_k & c_k & f'(c_k)=c_k^2-2 & \text{kept half}\\ \hline
1 & 0 & 2 & 1 & -1 & [1,2]\\
2 & 1 & 2 & 3/2 & 1/4 & [1,3/2]\\
3 & 1 & 3/2 & 5/4 & -7/16 & [5/4,3/2]\\
4 & 5/4 & 3/2 & 11/8 & -7/64 & [11/8,3/2]
\end{array}
$$

The last interval $[11/8,12/8]$ has length $1/8$ and midpoint $c_5=23/16=1.4375$. The exact stationary point is $x^*=\sqrt2\approx1.4142$, and since $f''(x)=2x\ge0$ on $[0,2]$, $f$ is convex there and $x^*$ is its minimizer on $[0,2]$. The output is about $0.023$ from $x^*$, below the guaranteed $\ell/2=1/16$. Note also that $c_3=5/4$ is farther from $x^*$ than $c_2=3/2$ (about $0.16$ against $0.09$). The interval shrinks at every step, but the midpoints need not improve monotonically. This establishes that four bisection steps locate the minimizer of $\tfrac13x^3-2x$ on $[0,2]$ to within $1/16$, with actual error about $0.023$.

## Newton's method in one variable

Newton's method solves a nonlinear equation $g(x)=0$, the root-finding problem. Following the lecture, $g$ denotes the function whose root we seek. In the minimization setting below $g=\nabla f$, which agrees with the notation of later chapters.

Let $g\in C^1$. Replace $g$ near the current guess $x_k$ by its tangent line $y=g(x_k)+g'(x_k)(x-x_k)$, which is the first-order Taylor polynomial with the $o(|x-x_k|)$ error dropped. Setting $y=0$ and calling the root $x_{k+1}$ gives

$$
x_{k+1}=x_k+p_k,\qquad p_k=-\frac{g(x_k)}{g'(x_k)},\qquad g'(x_k)\ne0.
$$

A flat tangent never meets the axis, which is why $g'(x_k)\ne0$ is required.

**Example.** Let $g(x)=x^2-2$ with positive root $x^*=\sqrt2\approx1.41421$, and start at $x_0=2$. The step is $x_{k+1}=x_k-(x_k^2-2)/(2x_k)$, and

$$
x_1=2-\frac{2}{4}=\frac32,\qquad
x_2=\frac32-\frac{1/4}{3}=\frac{17}{12},\qquad
x_3=\frac{17}{12}-\frac{1/144}{17/6}=\frac{577}{408}.
$$

The errors $x_k-x^*$ are approximately $5.9\times10^{-1}$, $8.6\times10^{-2}$, $2.5\times10^{-3}$ and $2.1\times10^{-6}$. The number of correct digits roughly doubles at each step (one, three, six). The bisection run above solved the same equation and was still $0.023$ away after four steps. This establishes that three Newton steps from $x_0=2$ approximate $\sqrt2$ to about six digits.

## Newton's method in n variables

Now let $g:\mathbb R^n\to\mathbb R^n$ with components $g_1,\dots,g_n$. Each component gets its own first-order Taylor approximation $g_i(x)\approx g_i(x_k)+\nabla g_i(x_k)^T(x-x_k)$, and stacking the rows gives

$$
g(x)\approx g(x_k)+J_g(x_k)(x-x_k),
$$

where the Jacobian $J_g$ is the $n\times n$ matrix whose row $i$ is $\nabla g_i^T$, so its $(i,j)$ entry is $\partial g_i/\partial x_j$. Asking the approximation to vanish at $x_{k+1}=x_k+p_k$ gives the Newton step as the solution of a linear system,

$$
J_g(x_k)\,p_k=-g(x_k),\qquad x_{k+1}=x_k+p_k.
$$

Each $g_i$ is replaced by its tangent plane at $x_k$, and we jump to the point where all $n$ planes vanish together. For $n=1$ this is the one-variable step. On paper $p_k=-J_g(x_k)^{-1}g(x_k)$, but the inverse is never formed. Solving the system by elimination gives the same step for less work.

**Example.** Let $g(x)=(x_1^2+x_2^2-5,\ x_1-x_2+1)^T$, whose roots are the intersections of a circle and a line, and let $x_0=(2,2)^T$. The Jacobian and the values are

$$
J_g(x)=\begin{pmatrix}2x_1&2x_2\\1&-1\end{pmatrix},\qquad
J_g(x_0)=\begin{pmatrix}4&4\\1&-1\end{pmatrix},\qquad
g(x_0)=\begin{pmatrix}3\\1\end{pmatrix}.
$$

The system $4p_1+4p_2=-3$, $p_1-p_2=-1$ gives $p_1=p_2-1$, then $8p_2-4=-3$, so $p_2=1/8$ and $p_1=-7/8$. Hence $x_1=(9/8,17/8)^T$. At $x_1$ we find $g(x_1)=(25/32,0)^T$. The second component vanishes because $g_2$ is linear, so its tangent plane is $g_2$ itself and the Newton step zeroes it exactly. From now on every iterate lies on the line. The next system is $\tfrac94p_1+\tfrac{17}4p_2=-\tfrac{25}{32}$, $p_1-p_2=0$, so $p_1=p_2=p$ with $\tfrac{26}{4}p=-\tfrac{25}{32}$, that is $p=-25/208$. Writing $9/8=234/208$ and $17/8=442/208$,

$$
x_2=\left(\frac{209}{208},\frac{417}{208}\right)^T\approx(1.004808,\ 2.004808)^T.
$$

Substituting $x_2=x_1+1$ into the circle gives $x_1^2+x_1-2=(x_1-1)(x_1+2)=0$, so the roots are $(1,2)^T$ and $(-2,-1)^T$. The iterates head for $x^*=(1,2)^T$ with errors $(1,0)^T$, $(1/8,1/8)^T$ and $(1/208,1/208)^T$. Continuing numerically, the error norms are about $1$, $1.8\times10^{-1}$, $6.8\times10^{-3}$, $1.1\times10^{-5}$ and $2.8\times10^{-11}$ for $k=0,\dots,4$. This establishes that Newton's method from $(2,2)^T$ converges to the root $(1,2)^T$ with roughly doubling digits once close.

## Newton's method for minimization

Let $f\in C^2(\mathbb R^n)$. A minimizer is a stationary point, so we look for a root of $g=\nabla f$, a system of $n$ equations $\partial f/\partial x_i=0$. Newton's method needs the Jacobian of $g$, whose row $i$ is $\nabla(\partial f/\partial x_i)^T$. Its $(i,j)$ entry is $\partial^2 f/\partial x_j\partial x_i$, and since mixed partials of a $C^2$ function commute (Schwarz), this is the $(i,j)$ entry of the Hessian. Thus $J_{\nabla f}=\nabla^2 f$, and the Newton step for minimization is

$$
\nabla^2 f(x_k)\,p_k=-\nabla f(x_k),\qquad x_{k+1}=x_k+p_k.
$$

In one variable it reads $x_{k+1}=x_k-f'(x_k)/f''(x_k)$, the root-finding step on $f'$. The step is repeated until the gradient is small, for example $\|\nabla f(x_k)\|\le10^{-8}$.

Newton's method looks for a root of $\nabla f$, so a root has to exist. The function $x_1^2+e^{x_1+x_2}$ has gradient $(2x_1+e^{x_1+x_2},\,e^{x_1+x_2})^T$, whose second entry is always positive. It has no stationary point and no minimizer, although it is positive and tends to $0$ along $x_1=0$, $x_2\to-\infty$.

**Example.** Let $f(x)=x_1^2+x_2^2+e^{x_1+x_2}$ and $x_0=(0,0)^T$. Write $s=e^{x_1+x_2}$. Then

$$
\nabla f(x)=\begin{pmatrix}2x_1+s\\2x_2+s\end{pmatrix},\qquad
\nabla^2 f(x)=\begin{pmatrix}2+s&s\\s&2+s\end{pmatrix}.
$$

For $d\ne0$, $d^T\nabla^2 f(x)d=2d_1^2+2d_2^2+s(d_1+d_2)^2>0$, so the Hessian is positive definite everywhere and $f$ is strictly convex on $\mathbb R^2$. A stationary point is therefore the unique global minimizer. Subtracting the two gradient equations gives $x_1=x_2=t$ with $2t+e^{2t}=0$, and the left side is negative at $t=-1$ and positive at $t=0$, so a root lies in $(-1,0)$. At $x_0$, $s=1$, $\nabla f(x_0)=(1,1)^T$ and $\nabla^2f(x_0)$ has rows $(3,1)$ and $(1,3)$. The system $3p_1+p_2=-1$, $p_1+3p_2=-1$ gives $p_1=p_2=-1/4$, so $x_1=(-1/4,-1/4)^T$ and the value drops from $1$ to $1/8+e^{-1/2}\approx0.7315$. At $x_1$, $s=e^{-1/2}\approx0.6065$ and both gradient entries equal $-1/2+e^{-1/2}\approx0.1065$. By symmetry $p_1=p_2=p$ with $(2+2e^{-1/2})p=\tfrac12-e^{-1/2}$, so $p\approx-0.1065/3.2131\approx-0.0332$ and $x_2\approx(-0.2832,-0.2832)^T$. Continuing,

$$
\begin{array}{c|c|c|c}
k & x_{1,k}=x_{2,k} & \|\nabla f(x_k)\| & f(x_k)\\ \hline
0 & 0 & 1.4 & 1\\
1 & -0.25 & 1.5\times10^{-1} & 0.731531\\
2 & -0.283156 & 1.8\times10^{-3} & 0.727970\\
3 & -0.283572 & 2.8\times10^{-7} & 0.727969\\
4 & -0.283572 & 6.3\times10^{-15} & 0.727969
\end{array}
$$

As a check, $2t+e^{2t}\approx-0.567143+0.567143=0$ at $t=-0.283572$. The iterates never leave the diagonal, where the step reduces to the one-variable Newton step on $2t+e^{2t}=0$. This establishes that the global minimizer is $x^*\approx(-0.283572,-0.283572)^T$ with $f(x^*)\approx0.727969$, reached to machine precision in four steps.

## The quadratic model

The same step arises from the second-order Taylor model of $f$ at $x_k$,

$$
q(p)=f(x_k)+\nabla f(x_k)^Tp+\tfrac12p^T\nabla^2 f(x_k)p,
$$

which matches $f$ in value, gradient and Hessian at $x_k$. Using $\nabla(c^Tp)=c$ and $\nabla(\tfrac12p^THp)=Hp$ for symmetric $H$, the stationarity condition $\nabla q(p)=\nabla f(x_k)+\nabla^2 f(x_k)p=0$ is exactly the Newton system. Newton's method fits a quadratic to $f$ at $x_k$ and jumps to its stationary point. If $f$ itself is a quadratic with positive definite matrix, it is its own model, and Newton's method reaches the minimizer in one step from any $x_k$.

The Hessian of $q$ is the constant matrix $\nabla^2 f(x_k)$, so the Hessian test classifies the model.

1. If $\nabla^2 f(x_k)\succeq0$, then $q$ is convex and its stationary points, if any, are global minimizers of $q$. A singular Hessian may leave the Newton system without a solution or with infinitely many.
2. If $\nabla^2 f(x_k)\succ0$, then $q$ is strictly convex, the Hessian is nonsingular, and the step goes to the unique minimizer of $q$. In this case $p_k$ is also a descent direction, since $\nabla f(x_k)^Tp_k=-p_k^T\nabla^2f(x_k)p_k<0$ whenever $\nabla f(x_k)\ne0$.
3. Otherwise $q$ is a saddle or a cap. The step still goes to the stationary point of $q$, which need not be a minimizer, and it may go uphill. For $f(x)=-x^2$ and $x_k=1$ the step is $-f'(1)/f''(1)=-(-2)/(-2)=-1$, landing on the maximizer $0$ and increasing $f$ from $-1$ to $0$.

Even when $\nabla^2f(x_k)\succ0$, the model is only trustworthy near $x_k$. For $f(x)=x-\ln x$ on $(0,\infty)$ one finds $f'(x)=1-1/x$, $f''(x)=1/x^2$, and the Newton step simplifies to $x_{k+1}=2x_k-x_k^2$. Then $1-x_{k+1}=(1-x_k)^2$, so from $x_0=1/2$ the errors are $1/2,1/4,1/16,1/256$. From $x_0=3$, however, $f''(3)=1/9$ makes the model very flat, its minimizer sits six units to the left, and $x_1=-3$ leaves the domain. The method works exactly for starts $0<x_0<2$.

**Example.** Let $f(x)=(x_1-x_2)^2+(x_1^2-1)^2$. Then

$$
\nabla f(x)=\begin{pmatrix}2(x_1-x_2)+4x_1(x_1^2-1)\\-2(x_1-x_2)\end{pmatrix},\qquad
\nabla^2 f(x)=\begin{pmatrix}12x_1^2-2&-2\\-2&2\end{pmatrix}.
$$

Since $f\ge0$ with equality exactly when $x_1=x_2$ and $x_1^2=1$, the global minimizers are $(1,1)^T$ and $(-1,-1)^T$. The leading minors are $12x_1^2-2$ and $24x_1^2-8$, so the Hessian is positive definite exactly when $|x_1|>1/\sqrt3\approx0.577$ and indefinite when $|x_1|<1/\sqrt3$.

From $x_0=(2,1)^T$ the gradient is $(26,-2)^T$ and the Hessian has rows $(46,-2)$ and $(-2,2)$, which is positive definite. The system $46p_1-2p_2=-26$, $-2p_1+2p_2=2$ gives $p_2=1+p_1$, $44p_1=-24$, so $p=(-6/11,5/11)^T$ and $x_1=(16/11,16/11)^T$. The value drops from $10$ to $(135/121)^2\approx1.245$, and the run continues to $(1,1)^T$ with $\|\nabla f\|\approx1.8\times10^{-11}$ after six steps.

From $x_0=(1/4,1/4)^T$ the gradient is $(-15/16,0)^T$ and the Hessian has rows $(-5/4,-2)$ and $(-2,2)$, with determinant $-13/2<0$. The model is a saddle, but the Newton system still has a unique solution. Its second row gives $p_1=p_2=p$, and the first reads $-\tfrac{13}{4}p=\tfrac{15}{16}$, so $p=-15/52$ and $x_1=(-1/26,-1/26)^T$. The value rises from $225/256\approx0.879$ to $(675/676)^2\approx0.997$. Continuing, the iterates converge fast to $(0,0)^T$, where $\nabla f=0$ and the Hessian has rows $(-2,-2)$ and $(-2,2)$ with determinant $-8$. That point is a saddle with $f=1$, the worst value of the whole run.

**Counterexample.** The second run shows that convergence of Newton's method to a stationary point does not imply convergence to a minimizer. Newton's method finds zeros of $\nabla f$ without distinguishing minima, maxima and saddles, so the Hessian must be checked at the end. This establishes that the same function yields convergence to a global minimizer from $(2,1)^T$ and to a saddle point from $(1/4,1/4)^T$.

## Order and rate of convergence

The methods above reach $x^*$ only in the limit, so besides whether a sequence converges we ask how fast.

**Definition.** Let $x_k\to x^*$ and $e_k=x_k-x^*$. The sequence converges with order $p\ge1$ and rate $\beta$ if

$$
\lim_{k\to\infty}\frac{\|e_{k+1}\|}{\|e_k\|^p}=\beta<\infty.
$$

For large $k$ this means $\|e_{k+1}\|\approx\beta\|e_k\|^p$. The definition involves a limit, so the ratio need not equal $\beta$ at any step. For Newton on $x^2-2$ from $x_0=2$, the ratios $e_{k+1}/e_k^2$ are $0.250$, $0.333$, $0.353$, $0.354$, settling near $\beta\approx0.354$.

**Definition.** The lecture names three cases. Linear convergence is $p=1$ with $0<\beta<1$. Quadratic convergence is $p=2$ with $\beta>0$. Superlinear convergence means $\|e_{k+1}\|/\|e_k\|\to0$, and the lecture reserves the name for sequences that in addition satisfy $\|e_{k+1}\|/\|e_k\|^2\to\infty$, so they are faster than every linear sequence but not quadratic. Many textbooks use only the first condition.

In the linear case $\beta<1$ is needed. With $\beta>1$ the error grows, and $\beta=1$ allows sequences such as $1/k$ that converge more slowly than any linear rate. A linear method gains a fixed number of digits per step, about $\log_{10}(1/\beta)$. A quadratic method roughly doubles its correct digits per step. With $e_0=1$, $\beta=1/2$ and the limit attained exactly, the linear errors $(1/2)^k$ need $30$ steps to fall below $10^{-9}$, while the quadratic errors $e_{k+1}=\tfrac12e_k^2$ give $e_5=2^{-31}\approx4.7\times10^{-10}$ after five.

**Remark.** For $p>1$ and any finite $\beta$, $\|e_{k+1}\|/\|e_k\|=(\|e_{k+1}\|/\|e_k\|^p)\,\|e_k\|^{p-1}\to\beta\cdot0=0$. Every order $p>1$ is therefore superlinear in the first sense. The converse fails, because $\|e_{k+1}\|/\|e_k\|\to0$ alone does not determine the order.

**Example.** The sequence $x_k=1+a^k$ with $0<a<1$ converges linearly to $1$ with rate $a$, since $e_{k+1}/e_k=a$. The sequence $x_k=a^{2^k}$ converges quadratically to $0$ with rate $1$, since $e_{k+1}=a^{2^{k+1}}=e_k^2$. The sequence $x_k=1+k^{-k}$ satisfies

$$
\frac{e_{k+1}}{e_k}=\left(\frac{k}{k+1}\right)^k\frac{1}{k+1}\to\frac1e\cdot0=0,\qquad
\frac{e_{k+1}}{e_k^2}=\left(\frac{k}{k+1}\right)^k\frac{k^k}{k+1}\to\infty,
$$

where the second limit uses $k^k/(k+1)\ge k^{k-1}/2$. This establishes that $1+k^{-k}$ is superlinear but not quadratic.

## Rates of bisection and Newton's method

For bisection, $|c_k-x^*|\le(b_k-a_k)/2=(b_1-a_1)/2^k$. The bound halves at each step, which is what is meant by calling bisection linear with rate $1/2$. The error itself can grow for one step, as $c_2$ and $c_3$ showed above.

**Definition.** An iterative method is locally convergent if for each solution $x^*$ there is $\delta>0$ such that every start $x_0$ with $\|x_0-x^*\|<\delta$ produces a sequence converging to $x^*$.

Newton's method is only locally convergent. Far from $x^*$ nothing is promised.

**Theorem.** Let $g\in C^2$ with $g(x^*)=0$ and $g'(x^*)\ne0$. If $x_0$ is close enough to $x^*$, Newton's method converges to $x^*$ quadratically. In $\mathbb R^n$ the same holds for $g$ with a nonsingular Jacobian $J_g(x^*)$.

**Proof.** We prove the one-variable case, as the lecture does. The $\mathbb R^n$ case is stated without proof. For minimization $g=f'$, so this requires $f\in C^3$. Since $g(x^*)=0$, Taylor's theorem around $x_k$ gives a point $\bar x_k$ between $x^*$ and $x_k$ with

$$
0=g(x_k)+g'(x_k)(x^*-x_k)+\tfrac12g''(\bar x_k)(x^*-x_k)^2.
$$

Solving for $g(x_k)$ and substituting into the Newton step,

$$
x_{k+1}-x^*=x_k-x^*-\frac{g(x_k)}{g'(x_k)}=\frac{g''(\bar x_k)}{2g'(x_k)}(x_k-x^*)^2.
$$

Choose $\eta>0$ such that $g'$ has no zero on $[x^*-\eta,x^*+\eta]$, which is possible by continuity. On this compact interval let $\alpha_1=\max|g''|$ and $\alpha_2=\min|g'|>0$, and set $\beta=\alpha_1/(2\alpha_2)$. If $\alpha_1=0$, the first step lands on $x^*$, so assume $\alpha_1>0$. For $x_k$ within $\eta$ of $x^*$, also $\bar x_k$ is, and $|e_{k+1}|\le\beta|e_k|^2$, that is $\beta|e_{k+1}|\le(\beta|e_k|)^2$. Start with $|e_0|<\eta$ and $\beta|e_0|<1$. Then $|e_1|\le(\beta|e_0|)|e_0|<|e_0|$, so $x_1$ satisfies the same two conditions, and by induction every $x_k$ does, with

$$
|x_k-x^*|\le\frac1\beta\left(\beta|x_0-x^*|\right)^{2^k}\longrightarrow0.
$$

Finally $\bar x_k\to x^*$, so by continuity $|e_{k+1}|/|e_k|^2\to|g''(x^*)|/(2|g'(x^*)|)\le\beta$. This limit is finite, so the order is at least two. ∎

The proof makes "close enough" explicit as $|x_0-x^*|<\eta$ together with $\beta|x_0-x^*|<1$. One caveat is not spelled out in the lecture. If $g''(x^*)=0$ the limit is $0$, and by the definition above the convergence is then faster than quadratic rather than quadratic with $\beta>0$. For $x^2-2$ the limit is $2/(2\cdot2\sqrt2)\approx0.354$, matching the observed ratios. For minimization the theorem gives local quadratic convergence near a stationary point with nonsingular Hessian, for instance a minimizer with positive definite Hessian.

**Counterexample.** Both hypotheses matter. For $g(x)=x^2$ the root $0$ has $g'(0)=0$, and the step is $x_{k+1}=x_k-x_k^2/(2x_k)=x_k/2$. Newton's method then converges only linearly with rate $1/2$, no better than bisection.

**Example.** Let $a>0$ and apply Newton's method to $g(x)=x^2-a$ from $x_0>0$, with $e_k=x_k-\sqrt a$. The step is $x_{k+1}=(x_k^2+a)/(2x_k)$, and subtracting $\sqrt a$ gives

$$
e_{k+1}=\frac{x_k^2-2\sqrt a\,x_k+a}{2x_k}=\frac{e_k^2}{2x_k}.
$$

Every $x_k$ is positive, so $e_k\ge0$ for $k\ge1$. Then $e_k<x_k$ gives $e_{k+1}\le e_k/2$, so $e_k\to0$, and $e_{k+1}/e_k^2=1/(2x_k)\to1/(2\sqrt a)$. For $a=2$, $x_0=2$, the ratios are $1/4$, $1/3$, $6/17\approx0.3529$ and $204/577\approx0.3535529$, approaching $\beta=1/(2\sqrt2)\approx0.3535534$ from below without ever equalling it. This establishes that Newton's square-root iteration converges quadratically with rate $1/(2\sqrt a)$ from every positive start.

[[NewtonVsBisection]]

The next chapter, [Line Search](/notes/line-search/), turns a direction such as the Newton step into a step that reliably decreases $f$.
