---
title: Quasi-Newton Methods
code: "13"
order: 15
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/13%20-%20Quasi-Newton%20Methods.pdf
---

Newton's method converges fast but needs the Hessian and a linear system at every step, while steepest descent needs only gradients but zigzags in narrow valleys. This chapter asks whether a matrix that behaves like the Hessian can be built from gradients alone, and answers with the quasi-Newton methods. The central requirement is the secant condition, which forces the model's gradient to agree with the observed change in the gradient. Symmetric rank one, DFP and BFGS updates are different ways of meeting it, and the curvature condition supplied by a Wolfe line search decides whether positive definiteness survives. The chapter uses the Newton step from [Newton's Method](/notes/newton/), the Wolfe conditions and exact line search from [Line Search](/notes/line-search/), descent directions from [Steepest Descent](/notes/steepest-descent/), and symmetric positive definite matrices from [Linear Algebra](/notes/linear-algebra/).

## The secant method in one variable

In one variable Newton's method for minimization is $x_{k+1}=x_k-f'(x_k)/f''(x_k)$. Replacing $f''(x_k)$, the slope of $f'$, by the slope of the secant of $f'$ through the last two iterates,

$$
f''(x_k)\approx\frac{f'(x_k)-f'(x_{k-1})}{x_k-x_{k-1}},
$$

gives the secant method

$$
x_{k+1}=x_k-\frac{x_k-x_{k-1}}{f'(x_k)-f'(x_{k-1})}\,f'(x_k),
$$

defined as long as $f'(x_k)\ne f'(x_{k-1})$. It needs only $f'$, but two starting points.

**Example.** Minimize $f(x)=\sin x$ from $x_0=0$ and $x_1=-1$, using $f'(x)=\cos x$. With $\cos(-1)\approx0.5403$ and $\cos0=1$,

$$
x_2\approx-1-\frac{-1}{0.5403-1}\times0.5403\approx-1-2.1753\times0.5403\approx-2.1753 .
$$

With $\cos(-2.1753)\approx-0.5684$,

$$
x_3\approx-2.1753-\frac{-1.1753}{-0.5684-0.5403}\times(-0.5684)\approx-2.1753+1.0601\times0.5684\approx-1.5728 .
$$

The iterate $x_2$ overshoots and $x_3$ returns close to $-\pi/2\approx-1.5708$, where $f'(-\pi/2)=0$ and $f''(-\pi/2)=1>0$. The lecture reports $x_4\approx-1.5707$ and $x_5\approx-1.5708$. The example establishes that two secant steps, using only $f'$, bring the iterate within about $0.002$ of the strict local minimizer $-\pi/2$.

## The secant condition

In $n$ variables we model $f$ around $x_k$ with a symmetric matrix $H_k$ in place of the Hessian. In this chapter, following the lecture, $H_k$ denotes an approximation of $\nabla^2f(x_k)$, not the exact Hessian. The model is

$$
y_k(x)=f(x_k)+\nabla f(x_k)^T(x-x_k)+\tfrac12(x-x_k)^TH_k(x-x_k).
$$

At $x_{k+1}$ we build the next model $y_{k+1}$ in the same way with $H_{k+1}$. We now know $\nabla f$ at two points and ask the gradient of the new model to match both. Since $\nabla y_{k+1}(x)=\nabla f(x_{k+1})+H_{k+1}(x-x_{k+1})$, the match at $x_{k+1}$ holds for every $H_{k+1}$. The match at $x_k$ reads $\nabla f(x_k)=\nabla f(x_{k+1})+H_{k+1}(x_k-x_{k+1})$, that is, $H_{k+1}(x_{k+1}-x_k)=\nabla f(x_{k+1})-\nabla f(x_k)$.

**Definition.** With the step and the gradient change

$$
\delta_k=x_{k+1}-x_k,\qquad \gamma_k=\nabla f(x_{k+1})-\nabla f(x_k),
$$

the secant condition, also called the quasi-Newton condition, is $H_{k+1}\delta_k=\gamma_k$.

In one variable it reads $H_{k+1}=\gamma_k/\delta_k$, the secant slope of $f'$, so the secant condition is the secant method in $n$ variables.

### What the secant condition fixes

For $f\in C^2$ in one variable the mean value theorem gives $f'(x_{k+1})-f'(x_k)=f''(\xi)\delta_k$ for some $\xi$ between the points. In $n$ variables there is no single $\xi$, but differentiating $t\mapsto\nabla f(x_k+t\delta_k)$ and integrating from $0$ to $1$ gives

$$
\gamma_k=\left(\int_0^1\nabla^2 f(x_k+t\delta_k)\,dt\right)\delta_k .
$$

So $H_{k+1}$ stands in for the Hessian averaged along the step, which is never computed. For a quadratic $f(x)=\frac12x^TQx+c^Tx+d$ we have $\gamma_k=Q\delta_k$, so $Q$ satisfies the secant condition for any two points. The secant condition gives $n$ equations for the $n(n+1)/2$ entries of a symmetric $H_{k+1}$, so for $n\ge2$ it does not determine the matrix. Each quasi-Newton method is a rule for choosing among the solutions.

**Example.** Let $f(x)=x_1^4+x_2^2$, $x_k=(0,0)^T$ and $x_{k+1}=(1,1)^T$. Then $\nabla f(x)=(4x_1^3,2x_2)^T$, so $\delta_k=(1,1)^T$ and $\gamma_k=(4,2)^T$. The Newton choice $H_{k+1}=\nabla^2f(x_{k+1})=\operatorname{diag}(12,2)$ gives $H_{k+1}\delta_k=(12,2)^T\ne\gamma_k$, and correspondingly the model gradient at $x_k$ is $(4-12,\ 2-2)^T=(-8,0)^T\ne\nabla f(x_k)=0$. Along the step $\nabla^2f(t,t)=\operatorname{diag}(12t^2,2)$, and integrating entry by entry gives the averaged Hessian $\operatorname{diag}(4,2)$, which maps $\delta_k$ to $(4,2)^T=\gamma_k$. Its first entry is $12\xi^2$ at $\xi=1/\sqrt3\approx0.58$, the mean value point of $4x_1^3$ on $[0,1]$. The example establishes that the Hessian at the endpoint violates the secant condition while the averaged Hessian satisfies it.

**Example.** Let $f(x)=x_1^2+x_1x_2+2x_2^2$, $x_k=(0,0)^T$ and $x_{k+1}=(1,0)^T$. Then $\delta_k=(1,0)^T$ and $\gamma_k=(2,1)^T$. A symmetric $\begin{pmatrix}a&b\\b&c\end{pmatrix}$ maps $\delta_k$ to $(a,b)^T$, so $a=2$, $b=1$ and $c$ is free. The Hessian $\begin{pmatrix}2&1\\1&4\end{pmatrix}$ is the member with $c=4$. The example establishes that a step along the $x_1$ axis fixes only the first column of $H_{k+1}$.

## Hessian and inverse Hessian updates

Multiplying $H_{k+1}\delta_k=\gamma_k$ by $B_{k+1}=H_{k+1}^{-1}$, the approximation of the inverse Hessian, gives the inverse secant condition

$$
B_{k+1}\gamma_k=\delta_k .
$$

Computing $H_{k+1}$ from $H_k$ is a Hessian update, and computing $B_{k+1}$ from $B_k$ is an inverse Hessian update. No update builds the matrix from scratch. Each adds a small correction. With $H_k$ the direction still requires solving $H_kd_k=-\nabla f(x_k)$. With $B_k$ it is a product,

$$
d_k=-B_k\nabla f(x_k),
$$

about $n^2$ multiplications and no linear system. By the descent proposition of [Steepest Descent](/notes/steepest-descent/), a positive definite $B_k$ makes $d_k$ a descent direction whenever $\nabla f(x_k)\ne0$.

**Remark.** Textbooks use other letters. Griva, Nash and Sofer write $B_k$ for our $H_k$ and $s_k,y_k$ for our $\delta_k,\gamma_k$, so their secant condition is $B_{k+1}s_k=y_k$. Nocedal and Wright also use $s_k,y_k$, with $B_k$ for the Hessian approximation and $H_k$ for the inverse, the opposite of the convention here. A formula taken from a book must be translated before use.

One starts from $x_0$ and a symmetric positive definite $B_0$, often $I$, and hopes that $H_k\to\nabla^2f(x^*)$ and $B_k\to\nabla^2f(x^*)^{-1}$. On quadratics this can happen in finitely many steps, as the examples below show. For a general $f$ it is not guaranteed.

## The curvature condition

The secant condition leaves freedom, so we also ask the new matrices for properties the Hessian has near a strict local minimizer, namely symmetry and positive definiteness. These two wishes are one, since the inverse of a symmetric positive definite matrix is symmetric positive definite.

Let $B_{k+1}$ be symmetric positive definite with $B_{k+1}\gamma_k=\delta_k$. Then $\gamma_k\ne0$, since otherwise $\delta_k=0$, and multiplying by $\gamma_k^T$ gives $\gamma_k^T\delta_k=\gamma_k^TB_{k+1}\gamma_k>0$.

**Definition.** The curvature condition is $\gamma_k^T\delta_k>0$.

It is therefore necessary for the existence of any symmetric positive definite matrix satisfying the secant condition, whatever the update. By the averaged Hessian formula, $\gamma_k^T\delta_k=\delta_k^T\left(\int_0^1\nabla^2f(x_k+t\delta_k)\,dt\right)\delta_k$, so the condition says that $f$ curves upwards along the step on average. For a quadratic with positive definite $Q$ it always holds. Where $f$ curves downwards it can fail, and the line search has to enforce it.

### The Wolfe conditions give it

The Wolfe conditions with $0<\mu<\eta<1$ are

$$
f(x_k+\alpha_kd_k)\le f(x_k)+\mu\,\alpha_k\nabla f(x_k)^Td_k,\qquad
\nabla f(x_k+\alpha_kd_k)^Td_k\ge\eta\,\nabla f(x_k)^Td_k .
$$

**Proposition.** Let $d_k$ be a descent direction and let $\alpha_k>0$ satisfy the second Wolfe condition with $\eta<1$. Then $\gamma_k^T\delta_k\ge\alpha_k(\eta-1)\nabla f(x_k)^Td_k>0$.

**Proof.** The step is $\delta_k=\alpha_kd_k$, so

$$
\gamma_k^T\delta_k=\alpha_k\left(\nabla f(x_{k+1})^Td_k-\nabla f(x_k)^Td_k\right)\ge\alpha_k(\eta-1)\nabla f(x_k)^Td_k ,
$$

where the inequality is the second Wolfe condition multiplied by $\alpha_k>0$. Both $\eta-1$ and $\nabla f(x_k)^Td_k$ are negative, so the bound is positive.

**Counterexample.** The Armijo condition alone does not imply the curvature condition. Let $f(x)=x^4-4x^2-x$, $x_0=0$, $d_0=-f'(0)=1$, $\mu=\frac14$ and $\eta=\frac34$. With $f'(x)=4x^3-8x-1$ we have $f(0)=0$ and slope $f'(0)d_0=-1$. For $\alpha_0=1$, $f(1)=-4\le-\frac14$, so Armijo holds. But $f'(1)d_0=-5<-\frac34$, so the second Wolfe condition fails, and $\gamma_0\delta_0=(f'(1)-f'(0))\cdot1=-4<0$. No positive $H_1$ satisfies the secant condition. For $\alpha_0=\frac32$, instead, $f(\frac32)=-\frac{87}{16}\le-\frac38$ and $f'(\frac32)=\frac12\ge-\frac34$, so both Wolfe conditions hold, and $\gamma_0\delta_0=\frac32\cdot\frac32=\frac94$, above the bound $\frac32\cdot\frac14\cdot1=\frac38$. Here $f''(0)=-8<0$, so $f$ curves down at the start. This is why quasi-Newton methods use a Wolfe line search rather than plain backtracking.

**Example.** The same failure in two variables shows that no symmetric positive definite matrix can satisfy the secant condition. Let $f(x)=\frac12x_1^2+x_2^4-2x_2^2-x_2$, $x_0=(1,0)^T$, $d_0=-\nabla f(x_0)=(-1,1)^T$, with slope $-2$. For $\alpha_0=\frac12$ the new point is $(\frac12,\frac12)^T$ with $f=-\frac{13}{16}\le\frac14$, so Armijo holds, but $\nabla f(x_1)^Td_0=-3<-\frac32$. Then $\delta_0=(-\frac12,\frac12)^T$, $\gamma_0=(-\frac12,-\frac32)^T$ and $\gamma_0^T\delta_0=-\frac12$. Every symmetric $H_1$ with $H_1\delta_0=\gamma_0$ has the form $\begin{pmatrix}b+1&b\\b&b-3\end{pmatrix}$ with determinant $-2b-3$. Positive definiteness needs $b>-1$ and $b<-\frac32$, which is impossible. The example establishes, by direct computation, the necessity of the curvature condition.

## The symmetric rank one update

The smallest correction that keeps what $B_k$ already knows is a matrix of rank one.

### Rank one matrices

For nonzero $u,v\in\mathbb R^n$ the outer product $uv^T$ has entries $u_iv_j$ and columns $v_ju$, so its rank is one. Conversely, a rank one matrix has all columns multiples of one vector $u$, so it equals $uv^T$. In general $uv^T$ is not symmetric, since $(uv^T)^T=vu^T$.

**Proposition.** A symmetric matrix of rank one has the form $\alpha uu^T$ with $\alpha\in\mathbb R$ and $u\in\mathbb R^n$.

**Proof.** Let $C=uv^T=vu^T$ with $u,v\ne0$. Multiplying by $u$ on the right gives $u(v^Tu)=v(u^Tu)$, so $v=\frac{v^Tu}{u^Tu}u$. With $\alpha=v^Tu/(u^Tu)$ this gives $C=uv^T=\alpha uu^T$.

Consequently a symmetric rank one change with a nonzero off-diagonal entry $(i,j)$ also changes the diagonal entries $\alpha u_i^2$ and $\alpha u_j^2$.

### The SR1 update

We try $B_{k+1}=B_k+\alpha uu^T$, which is symmetric for every $\alpha$ and $u$, and impose $B_{k+1}\gamma_k=\delta_k$. This gives $(\alpha\,u^T\gamma_k)\,u=\delta_k-B_k\gamma_k$, so $u$ must be parallel to $\delta_k-B_k\gamma_k$. Taking $u=\delta_k-B_k\gamma_k$ forces $\alpha=1/(u^T\gamma_k)$. A multiple $cu$ with $\alpha/c^2$ gives the same correction.

**Definition.** The symmetric rank one (SR1) update is

$$
B_{k+1}=B_k+\frac{(\delta_k-B_k\gamma_k)(\delta_k-B_k\gamma_k)^T}{(\delta_k-B_k\gamma_k)^T\gamma_k},
$$

defined when the denominator is nonzero.

Multiplying by $\gamma_k$ gives $B_{k+1}\gamma_k=B_k\gamma_k+(\delta_k-B_k\gamma_k)=\delta_k$. Since the direction of $u$ was forced, SR1 is the only symmetric rank one update satisfying the secant condition. If $\delta_k=B_k\gamma_k$ already, $B_{k+1}=B_k$. If $\delta_k\ne B_k\gamma_k$ but the denominator vanishes, no symmetric rank one update exists. Swapping $\gamma_k\leftrightarrow\delta_k$ and $B\leftrightarrow H$ gives the H form,

$$
H_{k+1}=H_k+\frac{(\gamma_k-H_k\delta_k)(\gamma_k-H_k\delta_k)^T}{(\gamma_k-H_k\delta_k)^T\delta_k},\qquad H_{k+1}\delta_k=\gamma_k .
$$

### The Sherman-Morrison formula

**Theorem.** Let $A$ be an invertible $n\times n$ matrix and $u,v\in\mathbb R^n$ with $1+v^TA^{-1}u\ne0$. Then $A+uv^T$ is invertible and

$$
(A+uv^T)^{-1}=A^{-1}-\frac{A^{-1}uv^TA^{-1}}{1+v^TA^{-1}u}.
$$

**Proof.** Let $Y$ be the right side. Using that $v^TA^{-1}u$ is a number,

$$
(A+uv^T)Y=I+uv^TA^{-1}-\frac{u\,(1+v^TA^{-1}u)\,v^TA^{-1}}{1+v^TA^{-1}u}=I .
$$

For square matrices a right inverse is the inverse.

**Proposition.** Let $B_k=H_k^{-1}$ be symmetric and let both SR1 denominators be nonzero. Then the B form and the H form of SR1 are inverses, $B_{k+1}H_{k+1}=I$.

**Proof.** Write $u=\delta_k-B_k\gamma_k$ and $w=\gamma_k-H_k\delta_k$. Sherman-Morrison with $A=H_k$, column $w/(w^T\delta_k)$ and row $w^T$ gives

$$
H_{k+1}^{-1}=B_k-\frac{B_kww^TB_k}{w^T\delta_k+w^TB_kw}.
$$

From $B_kH_k=I$ we get $B_kw=B_k\gamma_k-\delta_k=-u$, so the numerator is $uu^T$ by symmetry of $B_k$. The denominator is $w^T(\delta_k+B_kw)=w^TB_k\gamma_k=(B_kw)^T\gamma_k=-u^T\gamma_k$, which is nonzero by assumption, so Sherman-Morrison applies. Hence $H_{k+1}^{-1}=B_k+uu^T/(u^T\gamma_k)=B_{k+1}$.

**Example.** Let $B_k=H_k=I$, $\delta_k=(1,1)^T$ and $\gamma_k=(2,3)^T$. For the B form, $u=(-1,-2)^T$ and $u^T\gamma_k=-8$, so

$$
B_{k+1}=I-\frac18\begin{pmatrix}1&2\\2&4\end{pmatrix}=\begin{pmatrix}7/8&-1/4\\-1/4&1/2\end{pmatrix},\qquad B_{k+1}\gamma_k=\begin{pmatrix}1\\1\end{pmatrix}=\delta_k .
$$

For the H form, $w=(1,2)^T$ and $w^T\delta_k=3$, so $H_{k+1}=I+\frac13\begin{pmatrix}1&2\\2&4\end{pmatrix}=\begin{pmatrix}4/3&2/3\\2/3&7/3\end{pmatrix}$, and $H_{k+1}\delta_k=(2,3)^T=\gamma_k$. Multiplying entry by entry gives $B_{k+1}H_{k+1}=I$. The example establishes both secant conditions and the inverse relation of the proposition.

### SR1 and positive definiteness

For any $z$, with $u=\delta_k-B_k\gamma_k$,

$$
z^TB_{k+1}z=z^TB_kz+\frac{(u^Tz)^2}{u^T\gamma_k}.
$$

A positive denominator adds a square and keeps positive definiteness. A negative denominator subtracts and can destroy it. The curvature condition does not help, because the denominator is $(\delta_k-B_k\gamma_k)^T\gamma_k$, not $\gamma_k^T\delta_k$.

**Counterexample.** Let $B_k=I$, $\delta_k=(2,0)^T$ and $\gamma_k=(1,2)^T$. The curvature condition holds, $\gamma_k^T\delta_k=2>0$. But $u=(1,-2)^T$ and $u^T\gamma_k=-3$, so

$$
B_{k+1}=I-\frac13\begin{pmatrix}1&-2\\-2&4\end{pmatrix}=\begin{pmatrix}2/3&2/3\\2/3&-1/3\end{pmatrix}.
$$

The secant condition holds, $B_{k+1}\gamma_k=(2,0)^T$, but $e_2^TB_{k+1}e_2=-\frac13<0$ and $\det B_{k+1}=-\frac23$. So a symmetric positive definite $B_k$ and $\gamma_k^T\delta_k>0$ do not imply that the SR1 update is positive definite. The data are even consistent with a convex quadratic, since $Q=\begin{pmatrix}1/2&1\\1&4\end{pmatrix}$ is positive definite and $Q\delta_k=\gamma_k$. SR1 is nevertheless kept in practice, because its matrices are often closer to the true Hessian than those of the rank two updates, as Nocedal and Wright report.

[[SR1BFGSCompare]]

## The DFP and BFGS updates

A single rank one term has no freedom left. Two terms leave enough room to preserve positive definiteness.

### A rank two update

Try $B_{k+1}=B_k+\alpha uu^T+\beta vv^T$ and impose the inverse secant condition, $B_k\gamma_k+\alpha(u^T\gamma_k)u+\beta(v^T\gamma_k)v=\delta_k$. Choosing the known vectors $u=\delta_k$ and $v=B_k\gamma_k$, matching the $\delta_k$ terms and cancelling the $B_k\gamma_k$ terms gives $\alpha=1/(\delta_k^T\gamma_k)$ and $\beta=-1/(\gamma_k^TB_k\gamma_k)$.

**Definition.** The DFP update, after Davidon, Fletcher and Powell, is

$$
B_{k+1}^{DFP}=B_k+\frac{\delta_k\delta_k^T}{\delta_k^T\gamma_k}-\frac{B_k\gamma_k\gamma_k^TB_k}{\gamma_k^TB_k\gamma_k}.
$$

The curvature condition keeps the first denominator positive, and a positive definite $B_k$ keeps the second positive.

**Definition.** The BFGS update, after Broyden, Fletcher, Goldfarb and Shanno, is the DFP formula with $\gamma_k\leftrightarrow\delta_k$ and $B\leftrightarrow H$,

$$
H_{k+1}^{BFGS}=H_k+\frac{\gamma_k\gamma_k^T}{\gamma_k^T\delta_k}-\frac{H_k\delta_k\delta_k^TH_k}{\delta_k^TH_k\delta_k}.
$$

Both satisfy their secant conditions, by the same one-line check as for SR1.

### Which matrix is the inverse of which

For SR1 the swap of letters produced the inverse. For the rank two updates it produces a different method, so $B_{k+1}^{DFP}$ and $H_{k+1}^{BFGS}$ are not inverses in general. Applying Sherman-Morrison once per term to $H_{k+1}^{BFGS}$, a long computation that the lecture skips, gives the BFGS inverse update

$$
B_{k+1}^{BFGS}=B_k+\left(1+\frac{\gamma_k^TB_k\gamma_k}{\delta_k^T\gamma_k}\right)\frac{\delta_k\delta_k^T}{\delta_k^T\gamma_k}-\frac{\delta_k\gamma_k^TB_k+B_k\gamma_k\delta_k^T}{\delta_k^T\gamma_k}.
$$

It needs only $B_k\gamma_k$ and vector products, and multiplying by $\gamma_k$ confirms $B_{k+1}^{BFGS}\gamma_k=\delta_k$. Swapping the letters in this formula gives the inverse of DFP,

$$
H_{k+1}^{DFP}=H_k+\left(1+\frac{\delta_k^TH_k\delta_k}{\gamma_k^T\delta_k}\right)\frac{\gamma_k\gamma_k^T}{\gamma_k^T\delta_k}-\frac{\gamma_k\delta_k^TH_k+H_k\delta_k\gamma_k^T}{\gamma_k^T\delta_k}.
$$

From $B_k=H_k^{-1}$ one therefore has $B_{k+1}^{DFP}H_{k+1}^{DFP}=I$ and $B_{k+1}^{BFGS}H_{k+1}^{BFGS}=I$, while $B_{k+1}^{DFP}H_{k+1}^{BFGS}\ne I$ in general. The swap changes the method and the inverse keeps it.

**Example.** Let $B_k=H_k=I$, $\delta_k=(1,0)^T$ and $\gamma_k=(1,-1)^T$, so $\delta_k^T\gamma_k=1$, $\gamma_k^T\gamma_k=2$ and $\delta_k^T\delta_k=1$. Then

$$
B_{k+1}^{DFP}=I+\begin{pmatrix}1&0\\0&0\end{pmatrix}-\frac12\begin{pmatrix}1&-1\\-1&1\end{pmatrix}=\begin{pmatrix}3/2&1/2\\1/2&1/2\end{pmatrix},\qquad
H_{k+1}^{BFGS}=I+\begin{pmatrix}1&-1\\-1&1\end{pmatrix}-\begin{pmatrix}1&0\\0&0\end{pmatrix}=\begin{pmatrix}1&-1\\-1&2\end{pmatrix}.
$$

Their product is $\begin{pmatrix}1&-1/2\\0&1/2\end{pmatrix}\ne I$. The BFGS inverse update has bracket $1+2=3$ and gives $B_{k+1}^{BFGS}=I+3\begin{pmatrix}1&0\\0&0\end{pmatrix}-\begin{pmatrix}2&-1\\-1&0\end{pmatrix}=\begin{pmatrix}2&1\\1&1\end{pmatrix}$, and $B_{k+1}^{BFGS}H_{k+1}^{BFGS}=I$. The letter-swapped inverse formula gives $H_{k+1}^{DFP}=\begin{pmatrix}1&-1\\-1&3\end{pmatrix}$ with $B_{k+1}^{DFP}H_{k+1}^{DFP}=I$. All four matrices have positive first entry and positive determinant, namely $\frac12$ for $B_{k+1}^{DFP}$, $2$ for $H_{k+1}^{DFP}$, $1$ for $B_{k+1}^{BFGS}$ and $1$ for $H_{k+1}^{BFGS}$, so all are positive definite. The example establishes that the swap of letters gives a different method while the inverse formula gives the same one.

### Positive definiteness

Expanding the product below shows that the BFGS inverse update can be written in the product form used by Nocedal and Wright,

$$
B_{k+1}^{BFGS}=\left(I-\frac{\delta_k\gamma_k^T}{\delta_k^T\gamma_k}\right)B_k\left(I-\frac{\gamma_k\delta_k^T}{\delta_k^T\gamma_k}\right)+\frac{\delta_k\delta_k^T}{\delta_k^T\gamma_k}.
$$

**Proposition.** Let $B_k$ be symmetric positive definite and $\gamma_k^T\delta_k>0$. Then $B_{k+1}^{BFGS}$ is symmetric positive definite.

**Proof.** Symmetry is clear from the product form. Let $z\ne0$ and $w=z-\frac{\delta_k^Tz}{\delta_k^T\gamma_k}\gamma_k$. The left factor is the transpose of the right one, so

$$
z^TB_{k+1}^{BFGS}z=w^TB_kw+\frac{(\delta_k^Tz)^2}{\delta_k^T\gamma_k}.
$$

Both terms are nonnegative. If the second vanishes, then $\delta_k^Tz=0$, so $w=z\ne0$ and the first term is positive. Hence $z^TB_{k+1}^{BFGS}z>0$.

Its inverse $H_{k+1}^{BFGS}$ is then positive definite as well, and the same argument applied to the letter-swapped formulas gives the result for DFP. With a Wolfe line search the curvature condition holds at every step, so BFGS and DFP started from a symmetric positive definite $B_0$ stay positive definite and every $d_k$ is a descent direction. This is exactly the guarantee that SR1 lacks.

### The quasi-Newton algorithm

**Algorithm.** Quasi-Newton method in the notation of this chapter.

1. Choose $x_0$ and a symmetric positive definite $B_0$, often $B_0=I$.
2. For $k=0,1,2,\dots$, do the following.
   1. If $\nabla f(x_k)=0$, stop.
   2. Compute $d_k=-B_k\nabla f(x_k)$.
   3. Find $\alpha_k$ satisfying the Wolfe conditions and set $x_{k+1}=x_k+\alpha_kd_k$.
   4. Compute $\delta_k$ and $\gamma_k$, and update $B_{k+1}$ by the BFGS inverse update, or by DFP or SR1.

With $B_0=I$ the first step is a steepest descent step. Each step costs about $n^2$ operations and no linear system. The lecture states without proof that under suitable conditions these methods converge superlinearly, $\|e_{k+1}\|/\|e_k\|\to0$ with $e_k=x_k-x^*$, but not quadratically. Each step is slightly less effective than a Newton step, but much cheaper and free of second derivatives.

**Example.** Let $f(x)=x_1^2-2x_1x_2+2x_2^2$, $x_0=(2,1)^T$ and $B_0=I$, and use BFGS with the exact line search $\alpha_k=-\nabla f(x_k)^Td_k/(d_k^TQd_k)$, valid for this quadratic with Hessian $Q=\begin{pmatrix}2&-2\\-2&4\end{pmatrix}$. Here $Q$ is positive definite, with $2>0$ and $\det Q=4$. The gradient is $\nabla f(x)=(2x_1-2x_2,\ -2x_1+4x_2)^T$.

At $x_0$, $\nabla f(x_0)=(2,0)^T$ and $d_0=(-2,0)^T$. With $Qd_0=(-4,4)^T$, $d_0^TQd_0=8$ and slope $-4$, the step is $\alpha_0=\frac12$ and $x_1=(1,1)^T$. Then $\nabla f(x_1)=(0,2)^T$, $\delta_0=(-1,0)^T$, $\gamma_0=(-2,2)^T$ and $\gamma_0^T\delta_0=2>0$. The BFGS inverse update has $\gamma_0^TB_0\gamma_0=8$ and bracket $1+\frac82=5$, with $\delta_0\gamma_0^T+\gamma_0\delta_0^T=\begin{pmatrix}4&-2\\-2&0\end{pmatrix}$, so

$$
B_1=I+\frac52\begin{pmatrix}1&0\\0&0\end{pmatrix}-\frac12\begin{pmatrix}4&-2\\-2&0\end{pmatrix}=\begin{pmatrix}3/2&1\\1&1\end{pmatrix},
$$

with $B_1\gamma_0=(-1,0)^T=\delta_0$ and $\det B_1=\frac12>0$. Next $d_1=-B_1(0,2)^T=(-2,-2)^T$, with $Qd_1=(0,-4)^T$, $d_1^TQd_1=8$ and slope $-4$, so $\alpha_1=\frac12$ and $x_2=(0,0)^T$, where $\nabla f(x_2)=0$. One more update with $\delta_1=(-1,-1)^T$, $\gamma_1=(0,-2)^T$, $B_1\gamma_1=(-2,-2)^T$, $\gamma_1^TB_1\gamma_1=4$, $\delta_1^T\gamma_1=2$ and bracket $3$ gives

$$
B_2=\begin{pmatrix}3/2&1\\1&1\end{pmatrix}+\frac32\begin{pmatrix}1&1\\1&1\end{pmatrix}-\frac12\begin{pmatrix}4&4\\4&4\end{pmatrix}=\begin{pmatrix}1&1/2\\1/2&1/2\end{pmatrix}=Q^{-1}.
$$

The example establishes that BFGS with exact line search reaches the minimizer of this two-variable quadratic in two steps, and that $B_2$ equals $Q^{-1}$ exactly, although $B_1$ did not.

This is the last chapter of the notes. The quasi-Newton step relies on the Wolfe line search developed in [Line Search](/notes/line-search/), and the trust-region alternative to line searches is treated in [Modified Newton and Trust Regions](/notes/trust-region/).
