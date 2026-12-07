---
title: Optimality Conditions
code: "7"
order: 9
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/7%20-%20Optimality%20Conditions.pdf
---

Every unconstrained method in this course looks for points described by a small set of conditions on the gradient and the Hessian. This chapter states those conditions, proves each by a Taylor expansion around the candidate point and a sign check on every term, and marks exactly which direction each implication runs. First-order and second-order necessary conditions must hold at every local minimizer, a second-order sufficient condition certifies a strict local minimizer, and for convex functions the first-order condition is both necessary and sufficient for a global minimizer. The chapter uses Taylor's theorem and the Weierstrass theorem from [Calculus](/notes/calculus/), definite matrices and Sylvester's criterion from [Linear Algebra](/notes/linear-algebra/), descent directions from [Level Curves and Descent](/notes/level-curves/), and the gradient inequality from [Convex Functions](/notes/convex-functions/). Following the lecture, $H(x)=\nabla^2f(x)$ denotes the Hessian, and $\ell_s(x,y)$ denotes the segment between $x$ and $y$.

## First-order condition in one variable

We consider $\min_{x\in\mathbb R}f(x)$ with $f:\mathbb R\to\mathbb R$. The conditions below look at $f$ only near a point $x^*$, so they speak about local minimizers only.

**Theorem.** (FONC.) Let $f\in C^1$. If $x^*$ is a local minimizer of $f$, then $f'(x^*)=0$.

The condition is first order because only $f'$ appears, and necessary because every local minimizer satisfies it. It does not say that a point with $f'(x^*)=0$ is a minimizer.

**Proof.** Suppose $f'(x^*)>0$. Since $f'$ is continuous, there is $\delta>0$ with $f'(x)>0$ on $D=(x^*-\delta,x^*+\delta)$. For $x\in D$ the mean value theorem gives

$$
f(x)=f(x^*)+f'(\xi)(x-x^*),\qquad \xi\in\ell_s(x^*,x)\subseteq D,
$$

so $f'(\xi)>0$. For $x\in(x^*-\delta,x^*)$ the step $x-x^*$ is negative and $f(x)<f(x^*)$. Points arbitrarily close to $x^*$ on the left are lower, which contradicts local minimality. If $f'(x^*)<0$, the same argument with steps to the right gives $f(x)<f(x^*)$. Hence $f'(x^*)=0$.

One side where $f$ is lower is all the contradiction needs. The first-order Taylor expansion $f(x)=f(x^*)+f'(x^*)(x-x^*)+o(|x-x^*|)$ shows the same sign behaviour, since the remainder is negligible next to the first-order term for small steps.

**Definition.** For $f\in C^1$, a point $x^*$ with $f'(x^*)=0$ is a stationary point of $f$.

FONC says that local minimizers are found among stationary points. A stationary point may also be a maximizer, or neither. The result holds for $f$ defined on an open set, since the proof only steps slightly left and right of $x^*$.

**Counterexample.** FONC fails at the end of a closed interval. The function $f(x)=x$ on $[0,1]$ has its minimizer at $0$, where $f'(0)=1\neq0$.

**Example.** For $f(x)=x^2$ at $\bar x=1$ we have $f'(1)=2>0$ and $f'(x)=2x>0$ on $D=(0,2)$, so $\delta=1$ works. The step to $x=1/2$ gives $\tfrac14=1+2\xi\bigl(-\tfrac12\bigr)=1-\xi$, so $\xi=3/4\in D$. Then $f(1/2)=1+\tfrac32\cdot\bigl(-\tfrac12\bigr)=\tfrac14<1$, which establishes, through exactly the signs of the proof, that $\bar x=1$ is not a local minimizer.

## Second-order conditions in one variable

From now on in this section let $f\in C^2$.

**Theorem.** (SONC.) If $x^*$ is a local minimizer of $f$, then $f'(x^*)=0$ and $f''(x^*)\ge0$.

**Proof.** FONC gives $f'(x^*)=0$. Suppose $f''(x^*)<0$. By continuity there is $\delta>0$ with $f''<0$ on $D=(x^*-\delta,x^*+\delta)$. For $x\in D$, $x\neq x^*$, the second-order form of Taylor's theorem gives

$$
f(x)=f(x^*)+\underbrace{f'(x^*)(x-x^*)}_{=0}+\tfrac12\underbrace{f''(\xi)}_{<0}\underbrace{(x-x^*)^2}_{>0},\qquad\xi\in\ell_s(x^*,x)\subseteq D .
$$

So $f(x)<f(x^*)$ on both sides of $x^*$, a contradiction.

**Theorem.** (SOSC.) If $f'(x^*)=0$ and $f''(x^*)>0$, then $x^*$ is a strict local minimizer of $f$.

Sufficient means that the condition guarantees a minimizer. Strict means that every nearby point is strictly higher. The price is the strict inequality $f''(x^*)>0$ in place of the $\ge$ of SONC.

**Proof.** By continuity there is $\delta>0$ with $f''>0$ on $D=(x^*-\delta,x^*+\delta)$. The same expansion gives $f(x)=f(x^*)+\tfrac12f''(\xi)(x-x^*)^2>f(x^*)$ for all $x\in D$, $x\neq x^*$. The sign of $f''$ is needed on all of $D$, because Taylor's theorem evaluates $f''$ at an unknown point $\xi$.

A local maximizer of $f$ is a local minimizer of $-f$, and $(-f)''=-f''$. So a local maximizer has $f''(x^*)\le0$, and $f'(x^*)=0$ with $f''(x^*)<0$ gives a strict local maximizer.

**Example.** For $f(x)=x^3-3x$ the stationary points solve $f'(x)=3(x-1)(x+1)=0$. With $f''(x)=6x$, the point $x=1$ has $f''(1)=6>0$ and is a strict local minimizer with value $-2$, and $x=-1$ has $f''(-1)=-6<0$ and is a strict local maximizer with value $2$. Since $x^3\to-\infty$ as $x\to-\infty$, the function has no global minimizer, so $x=1$ is local only.

## Convexity and the gap between the conditions

FONC and SONC are necessary only, and SOSC is sufficient only. Convexity closes the gap at first order.

**Theorem.** (FONSC.) Let $f:\mathbb R\to\mathbb R$ be convex with $f\in C^1$. Then $x^*$ is a global minimizer of $f$ if and only if $f'(x^*)=0$.

**Proof.** A global minimizer is local, so FONC gives $f'(x^*)=0$. Conversely, the gradient inequality for convex functions gives $f(x)\ge f(x^*)+f'(x^*)(x-x^*)=f(x^*)$ for all $x$. A convex function never lies below its tangent, and at $x^*$ the tangent is flat.

**Example.** For $f(x)=e^x-2x$ we have $f''(x)=e^x>0$, so $f$ is convex on $\mathbb R$. The equation $f'(x^*)=e^{x^*}-2=0$ gives $x^*=\log2\approx0.693$, which is therefore the global minimizer, with minimum $2-2\log2\approx0.614$.

No second-order condition is both necessary and sufficient. The functions $x^4$ and $x^3$ both have $f'(0)=f''(0)=0$.

**Counterexample.** SOSC is not necessary. For $f(x)=x^4$, $x^*=0$ satisfies SONC but not SOSC, yet $x^4>0=f(0)$ for $x\neq0$, so $0$ is a strict global minimizer.

**Counterexample.** SONC is not sufficient. For $f(x)=x^3$, $x^*=0$ satisfies SONC, but $x^3<0$ for $x<0$ and $x^3>0$ for $x>0$, so $0$ is neither a minimizer nor a maximizer.

Both functions give the same two numbers $f'(0)=0$ and $f''(0)=0$ and have different behaviour at $0$. A test that reads only $f'(x^*)$ and $f''(x^*)$ must give the same verdict for both, so it cannot be necessary and sufficient.

## Higher-order derivative test

The functions $x^4$ and $x^3$ differ in their first nonzero derivative at $0$, which is $f''''(0)=24$ for $x^4$ and $f'''(0)=6$ for $x^3$.

**Proposition.** Let $f\in C^k$ near $x^*$ with $f'(x^*)=\dots=f^{(k-1)}(x^*)=0$ and $f^{(k)}(x^*)\neq0$.

1. If $k$ is even and $f^{(k)}(x^*)>0$, then $x^*$ is a strict local minimizer.
2. If $k$ is even and $f^{(k)}(x^*)<0$, then $x^*$ is a strict local maximizer.
3. If $k$ is odd, then $x^*$ is neither a local minimizer nor a local maximizer.

**Proof.** Taylor's theorem of order $k-1$ with Lagrange remainder, in which every intermediate term vanishes, gives

$$
f(x)-f(x^*)=\frac{f^{(k)}(\xi)}{k!}(x-x^*)^k,\qquad\xi\in\ell_s(x^*,x).
$$

By continuity $f^{(k)}$ has the sign of $f^{(k)}(x^*)$ on some interval $D$ around $x^*$, and $\xi\in D$ whenever $x\in D$. For even $k$ the factor $(x-x^*)^k$ is positive on both sides, so $f(x)-f(x^*)$ has the sign of $f^{(k)}(x^*)$ throughout $D\setminus\{x^*\}$. For odd $k$ that factor changes sign at $x^*$, so $f$ is lower on one side and higher on the other in every neighbourhood.

The case $k=1$ is the FONC argument and $k=2$ is the SOSC argument. For $x^4$ we get $k=4$ with $f''''(0)=24>0$, a strict local minimizer. For $x^3$ we get $k=3$, neither. For $-x^4$ we get $k=4$ with $-24<0$, a strict local maximizer.

**Example.** This worked example from the lecture classifies the stationary points of $f(x)=x^4-4x^3$ and $g(x)=1-\cos x-x^2/2$.

For $f$, $f'(x)=4x^2(x-3)$ vanishes at $x=0$ and $x=3$, and $f''(x)=12x^2-24x$. At $x=3$, $f''(3)=108-72=36>0$, so SOSC gives a strict local minimizer with $f(3)=81-108=-27$. At $x=0$, $f''(0)=0$ and the second-order conditions are silent. Since $f'''(x)=24x-24$ gives $f'''(0)=-24\neq0$, we have $k=3$, odd, so $0$ is neither a minimizer nor a maximizer, whatever the sign of $f'''(0)$. Directly, $f(x)=x^3(x-4)$ is negative for small $x>0$ and positive for small $x<0$.

For $g$, the derivatives at $0$ are $g'(0)=\sin0-0=0$, $g''(0)=\cos0-1=0$, $g'''(0)=-\sin0=0$ and $g''''(0)=-\cos0=-1$. So $k=4$ is even with a negative derivative, and $x^*=0$ is a strict local maximizer. The series $g(x)=-x^4/24+\dots$ confirms the term $g''''(0)x^4/4!$. This establishes the classification of all three stationary points, two of which the second-order conditions could not decide.

## Descent directions in several variables

We now consider $\min_{x\in\mathbb R^n}f(x)$ for $f:\mathbb R^n\to\mathbb R$, assumed bounded below. A continuous $f$ with $f(x)\to+\infty$ as $\|x\|\to\infty$ is called coercive, and such a function attains a global minimum. A point $x^*$ is a local minimizer if $f(x^*)\le f(x)$ for all $x$ in some ball $B_\delta(x^*)$.

**Definition.** A vector $d$ is a descent direction for $f$ at $\bar x$ if there is $\delta>0$ with $f(\bar x+\alpha d)<f(\bar x)$ for all $\alpha\in(0,\delta)$.

The previous chapters took the sign of the slope as the working definition. Here the decrease itself is the definition, and the next proposition links the two.

**Proposition.** Let $f\in C^1$ and $\bar x\in\mathbb R^n$. If $\nabla f(\bar x)^Td<0$, then $d$ is a descent direction for $f$ at $\bar x$.

**Proof.** The function $x\mapsto\nabla f(x)^Td$ is continuous and negative at $\bar x$, so there is $\delta>0$ with $\nabla f(x)^Td<0$ for all $x\in\ell_s(\bar x,\bar x+\delta d)$. For $\alpha\in(0,\delta)$ the first-order form of Taylor's theorem gives

$$
f(\bar x+\alpha d)=f(\bar x)+\alpha\,\nabla f(\xi)^Td,\qquad\xi\in\ell_s(\bar x,\bar x+\alpha d),
$$

and the last term is negative.

The converse fails. At a stationary point $\nabla f(\bar x)^Td=0$ for every $d$, and whether $f$ still decreases along some $d$ is decided by higher-order terms.

**Example.** For $f(x)=x_1^2+2x_2^2$, $\bar x=(1,1)^T$ and $d=(1,-1)^T$ the slope is $\nabla f(\bar x)^Td=2-4=-2<0$. Along the ray, $f(1+\alpha,1-\alpha)=3-2\alpha+3\alpha^2$, so $f(\bar x+\alpha d)-f(\bar x)=\alpha(3\alpha-2)<0$ exactly for $0<\alpha<2/3$. The proposition promised some $\delta$, and here the largest one is $2/3$.

## First-order condition in several variables

**Theorem.** (FONC.) Let $f:\mathbb R^n\to\mathbb R$ with $f\in C^1$. If $x^*$ is a local minimizer of $f$, then $\nabla f(x^*)=0$.

**Proof.** Suppose $\nabla f(x^*)\neq0$ and take $d=-\nabla f(x^*)$. Then $\nabla f(x^*)^Td=-\|\nabla f(x^*)\|^2<0$, so $d$ is a descent direction and $f(x^*+\alpha d)<f(x^*)$ for all $\alpha\in(0,\delta)$. Since $\|\alpha d\|\to0$ as $\alpha\to0$, every ball around $x^*$ contains a lower point, a contradiction.

Along any direction $d$ the one-variable function $\alpha\mapsto f(x^*+\alpha d)$ has slope $\nabla f(x^*)^Td$ at $0$, so FONC in $\mathbb R^n$ is the one-variable FONC in every direction at once.

**Theorem.** Let $f:\mathbb R^n\to\mathbb R$ be convex with $f\in C^1$. Then $x^*$ is a global minimizer if and only if $\nabla f(x^*)=0$.

**Proof.** Necessity is FONC. For sufficiency, the gradient inequality gives $f(x)\ge f(x^*)+\nabla f(x^*)^T(x-x^*)=f(x^*)$ for all $x\in\mathbb R^n$.

**Example.** For $f(x)=x_1e^{-x_1^2-x_2^2}$ the gradient is

$$
\nabla f(x)=e^{-x_1^2-x_2^2}\begin{pmatrix}1-2x_1^2\\-2x_1x_2\end{pmatrix}.
$$

The exponential never vanishes, so $1-2x_1^2=0$ and $x_1x_2=0$. The first gives $x_1=\pm1/\sqrt2\neq0$ and then $x_2=0$. The stationary points are $x_1^*=(1/\sqrt2,0)^T$ and $x_2^*=(-1/\sqrt2,0)^T$. FONC produces these two candidates and no verdict.

**Example.** This worked example from the lecture uses $f(x)=x_1^2-x_1x_2+2x_2^2-2x_1+e^{x_1+x_2}$ at $\bar x=(0,0)^T$. The gradient is

$$
\nabla f(x)=\begin{pmatrix}2x_1-x_2-2+e^{x_1+x_2}\\-x_1+4x_2+e^{x_1+x_2}\end{pmatrix},\qquad\nabla f(\bar x)=\begin{pmatrix}-1\\1\end{pmatrix}\neq0,
$$

so by FONC $\bar x$ is not a local minimizer. The steepest descent direction $d=(1,-1)^T$ has slope $-1-1=-2<0$, so it is a descent direction.

On the ray $\bar x+\alpha d=(\alpha,-\alpha)^T$ we have $x_1+x_2=0$, so the exponential equals $1$ and

$$
f(\alpha,-\alpha)=\alpha^2+\alpha^2+2\alpha^2-2\alpha+1=4\alpha^2-2\alpha+1 .
$$

The change $2\alpha(2\alpha-1)$ is negative exactly for $0<\alpha<1/2$. The derivative $8\alpha-2$ vanishes at $\alpha=1/4$, the second derivative is $8>0$, and $f(1/4,-1/4)=\tfrac14-\tfrac12+1=\tfrac34$.

The Hessian is

$$
H(x)=\begin{pmatrix}2+e^{s}&-1+e^{s}\\-1+e^{s}&4+e^{s}\end{pmatrix},\qquad s=x_1+x_2,
$$

with leading minors $2+e^s>0$ and $(2+e^s)(4+e^s)-(-1+e^s)^2=7+8e^s>0$. So $H(x)$ is positive definite everywhere and $f$ is strictly convex on $\mathbb R^2$. By the convex FONC every stationary point is a global minimizer, and by strict convexity there is at most one. The stationary equations cannot be solved by hand. A numerical solver gives $x^*\approx(0.3304,-0.2017)^T$ with $f(x^*)\approx0.7337$. This establishes that $\bar x$ is not optimal, that one exact step along $-\nabla f(\bar x)$ lowers $f$ from $1$ to $0.75$, and that the unique global minimum is about $0.734$.

## Second-order necessary condition in several variables

At a stationary point the first-order term vanishes, so the second-order term decides. Recall that $H$ is positive semidefinite if $d^THd\ge0$ for all $d$, and positive definite if $d^THd>0$ for all $d\neq0$.

**Theorem.** (SONC.) Let $f\in C^2$. If $x^*$ is a local minimizer, then $\nabla f(x^*)=0$ and $H(x^*)$ is positive semidefinite.

**Proof.** FONC gives $\nabla f(x^*)=0$. Suppose $d^TH(x^*)d<0$ for some $d$. By continuity there is $\delta>0$ with $d^TH(x)d<0$ for all $x\in\ell_s(x^*,x^*+\delta d)$. For $\alpha\in(0,\delta)$,

$$
f(x^*+\alpha d)=f(x^*)+\alpha\underbrace{\nabla f(x^*)^Td}_{=0}+\tfrac12\alpha^2\underbrace{d^TH(\xi)d}_{<0}<f(x^*),
$$

with $\xi\in\ell_s(x^*,x^*+\alpha d)$. These points approach $x^*$, a contradiction.

A direction of negative curvature is a way down even where the slope is zero. This is the descent that the gradient cannot detect at a stationary point.

## Second-order sufficient condition and saddle points

**Theorem.** (SOSC.) Let $f\in C^2$. If $\nabla f(x^*)=0$ and $H(x^*)$ is positive definite, then $x^*$ is a strict local minimizer.

**Proof.** The leading principal minors of $H(x)$ are polynomials in its continuous entries and are positive at $x^*$, so by Sylvester's criterion $H(x)$ is positive definite on some ball $B_\delta(x^*)$. For $x\in B_\delta(x^*)$, $x\neq x^*$,

$$
f(x)=f(x^*)+\nabla f(x^*)^T(x-x^*)+\tfrac12(x-x^*)^TH(\xi)(x-x^*),\qquad\xi\in\ell_s(x^*,x).
$$

The ball is convex, so $\xi\in B_\delta(x^*)$, the quadratic term is positive, and $f(x)>f(x^*)$.

The conclusion is local. A positive definite Hessian at a stationary point says nothing about points outside the ball. Applied to $-f$, a local maximizer has a negative semidefinite Hessian, and a stationary point with a negative definite Hessian is a strict local maximizer. If the Hessian at a stationary point is indefinite, SONC fails for both $f$ and $-f$, so the point is neither, and it is called a saddle point. A stationary point whose Hessian is positive semidefinite but singular lies in the gap, where the second-order conditions give no verdict.

**Example.** Return to $f(x)=x_1e^{-x_1^2-x_2^2}$. Differentiating the gradient gives

$$
H(x)=e^{-x_1^2-x_2^2}\begin{pmatrix}2x_1(2x_1^2-3)&-2x_2(1-2x_1^2)\\-2x_2(1-2x_1^2)&2x_1(2x_2^2-1)\end{pmatrix}.
$$

At both stationary points $x_2=0$, $2x_1^2=1$ and the exponential is $e^{-1/2}$, so the off-diagonal entries vanish. At $x_1^*$, $2x_1=\sqrt2$ and

$$
H(x_1^*)=\begin{pmatrix}-2\sqrt2e^{-1/2}&0\\0&-\sqrt2e^{-1/2}\end{pmatrix},
$$

which is negative definite, with entries about $-1.72$ and $-0.86$. So $x_1^*$ is a strict local maximizer with value $e^{-1/2}/\sqrt2\approx0.429$. At $x_2^*$ both entries change sign, the Hessian is positive definite, and $x_2^*$ is a strict local minimizer with value $\approx-0.429$. This agrees with the sign of $f$, which is the sign of $x_1$.

**Example.** This worked example from the lecture takes $f(x)=2x_1^2+x_2^2-2x_1x_2+2x_1^3+x_1^4$. The gradient is

$$
\nabla f(x)=\begin{pmatrix}4x_1-2x_2+6x_1^2+4x_1^3\\2x_2-2x_1\end{pmatrix}.
$$

The second component forces $x_2=x_1$, and then the first becomes $2x_1+6x_1^2+4x_1^3=2x_1(2x_1^2+3x_1+1)=0$. The quadratic formula gives $x_1=(-3\pm1)/4$, so the stationary points are $(0,0)^T$, $(-1/2,-1/2)^T$, $(-1,-1)^T$. The Hessian is

$$
H(x)=\begin{pmatrix}4+12x_1+12x_1^2&-2\\-2&2\end{pmatrix}.
$$

At $(0,0)^T$ the corner entry is $4$, with minors $4>0$ and $8-4=4>0$, so it is positive definite and the point is a strict local minimizer with $f=0$. At $(-1/2,-1/2)^T$ the entry is $4-6+3=1$, and the determinant $2-4=-2<0$ means one positive and one negative eigenvalue, so the point is a saddle with $f=\tfrac{8}{16}+\tfrac4{16}-\tfrac8{16}-\tfrac4{16}+\tfrac1{16}=\tfrac1{16}$. At $(-1,-1)^T$ the entry is $4-12+12=4$, the same positive definite matrix, so it is a strict local minimizer with $f=2+1-2-2+1=0$.

Expanding shows $f(x)=(x_1-x_2)^2+x_1^2(1+x_1)^2\ge0$, so both strict local minimizers are global minimizers, and neither is the unique one. On the line $x_2=x_1$ we get $f=x_1^2(1+x_1)^2$, which climbs from $0$ over the saddle value $1/16$ and back to $0$. Since $f(0,x_2)=x_2^2\to\infty$ there is no global maximizer, and since no stationary point is a maximizer there is no local maximizer either. This establishes a complete classification, including the global status that the second-order conditions alone could not provide.

**Counterexample.** A positive semidefinite Hessian at a stationary point is not sufficient. Let $f(x)=(x_2-x_1^2)^2+x_1^5$. The gradient components are $5x_1^4-4x_1(x_2-x_1^2)$ and $2(x_2-x_1^2)$. The second forces $x_2=x_1^2$, and then the first is $5x_1^4=0$, so the origin is the only stationary point. There

$$
H(0)=\begin{pmatrix}0&0\\0&2\end{pmatrix},
$$

which is positive semidefinite and singular, so SONC holds and SOSC does not apply. On the curve $x_2=x_1^2$ we get $f=x_1^5$, which is negative for $x_1<0$ and positive for $x_1>0$. Every ball around the origin contains lower and higher points, so the origin is neither a minimizer nor a maximizer.

**Counterexample.** Minimality on every line through a point does not imply local minimality. Let $f(x)=(x_2-x_1^2)(x_2-2x_1^2)=x_2^2-3x_1^2x_2+2x_1^4$, taken from the lecture's worked examples. The gradient $(-6x_1x_2+8x_1^3,\ 2x_2-3x_1^2)^T$ vanishes only at the origin, since $x_2=3x_1^2/2$ turns the first component into $-x_1^3$. The Hessian there is again $\operatorname{diag}(0,2)$. On the line $td$,

$$
\varphi(t)=f(td)=t^2d_2^2-3t^3d_1^2d_2+2t^4d_1^4 .
$$

If $d_2\neq0$, then $\varphi'(0)=0$ and $\varphi''(0)=2d_2^2>0$, a strict local minimizer at $t=0$. If $d_2=0$, then $\varphi(t)=2t^4d_1^4$ with first nonzero derivative $\varphi''''(0)=48d_1^4>0$, again a strict local minimizer. Yet on the parabola $x_2=3x_1^2/2$,

$$
f\Bigl(x_1,\tfrac32x_1^2\Bigr)=\frac{x_1^2}2\cdot\Bigl(-\frac{x_1^2}2\Bigr)=-\frac{x_1^4}4<0,
$$

so the origin is not a local minimizer, and $f(0,x_2)=x_2^2>0$ shows it is not a local maximizer. The function is negative exactly between the parabolas $x_2=x_1^2$ and $x_2=2x_1^2$, and near the origin every line misses this thin region while the parabola $x_2=3x_1^2/2$ runs inside it. A local minimizer needs a whole ball, and lines do not detect that.

[[StationaryClassifier]]

The lecture summarizes the procedure for classifying stationary points. Solve $\nabla f(x)=0$ and inspect $H$ at each solution. A positive definite Hessian gives a strict local minimizer and a negative definite one a strict local maximizer. A Hessian that is not positive semidefinite rules out a minimizer, and one that is not negative semidefinite rules out a maximizer. A positive semidefinite singular Hessian gives no verdict, and then $f$ itself must be examined along lines or curves through the point.

The next chapter, [Newton's Method](/notes/newton/), turns these conditions into an algorithm that solves $\nabla f(x)=0$ using the Hessian, and therefore finds stationary points that need not be minimizers.
