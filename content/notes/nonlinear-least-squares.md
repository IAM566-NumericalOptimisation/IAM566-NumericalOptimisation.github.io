---
title: Gauss-Newton and Levenberg-Marquardt
code: "12"
order: 14
status: published
pdf: https://github.com/IAM566-NumericalOptimisation/lecture-notes_AI-Generated/blob/main/12%20-%20Gauss-Newton%20and%20Levenberg-Marquardt.pdf
---

A nonlinear least squares loss is a sum of squared residuals, and this chapter asks how the special shape of such a sum can be used to build cheaper and safer variants of Newton's method. The gradient and Hessian of a sum of squares split into a part made of first derivatives and a part weighted by the residuals. Gauss-Newton keeps the first part and adds a line search. Levenberg-Marquardt replaces the second part by a multiple of the identity and turns out to be a trust-region method. The chapter uses the nonlinear least squares setting and ridge regression from [Least Squares Data Fitting](/notes/least-squares/), the Newton step from [Newton's Method](/notes/newton/), backtracking from [Line Search](/notes/line-search/), descent directions from [Steepest Descent](/notes/steepest-descent/), the Hessian test from [Convex Functions](/notes/convex-functions/), and the trust-region subproblem and ratio test from [Modified Newton and Trust Regions](/notes/trust-region/).

## Residuals and the loss

The parameters are $x\in\mathbb R^n$, the data points are $(t_j,y_j)$ for $j=1,\dots,m$, and $m(x;t)$ is the model, usually with $m\ge n$. The letter $m$ alone counts data points, and $m(x;t)$ is the model. All norms are Euclidean. Following the lecture, the residuals are written $f_j$ with lower case, and $f$ without an index denotes the loss.

**Definition.** The residual of data point $j$ and the residual vector are

$$
f_j(x)=y_j-m(x;t_j),\qquad F(x)=\left(f_1(x),\dots,f_m(x)\right)^T,
$$

and the loss is

$$
f(x)=\frac12\sum_{j=1}^m f_j(x)^2=\frac12F(x)^TF(x)=\frac12\|F(x)\|^2 .
$$

We assume every $f_j\in C^2$.

## The gradient

The chain rule on each square gives

$$
\frac{\partial f}{\partial x_i}=\sum_{j=1}^m f_j(x)\,\frac{\partial f_j}{\partial x_i}(x).
$$

This is a row of derivatives times the column $F(x)$. Stacking the rows for $i=1,\dots,n$ produces the $n\times m$ gradient matrix whose column $j$ is $\nabla f_j$. Its transpose is the Jacobian $J_F$, the $m\times n$ matrix with rows $\nabla f_j^T$. Thus

$$
\nabla f(x)=J_F(x)^TF(x)=\sum_{j=1}^m f_j(x)\,\nabla f_j(x).
$$

A residual that is already zero contributes nothing, and only first derivatives of the residuals are needed. For the linear case $F(x)=y-Xx$ with model matrix $X$ we have $J_F=-X$ and $\nabla f(x)=X^TXx-X^Ty$, whose zero gives the normal equations.

**Example.** Fit $m(x;t)=x_1e^{x_2t}$ to the data $(-1,1)$, $(0,2)$, $(1,4)$, starting at $x_0=(1,0)^T$. The residuals are $f_j=y_j-x_1e^{x_2t_j}$ with derivatives $\partial f_j/\partial x_1=-e^{x_2t_j}$ and $\partial f_j/\partial x_2=-x_1t_je^{x_2t_j}$, so

$$
F(x)=\begin{pmatrix}1-x_1e^{-x_2}\\2-x_1\\4-x_1e^{x_2}\end{pmatrix},\qquad
J_F(x)=\begin{pmatrix}-e^{-x_2}&x_1e^{-x_2}\\-1&0\\-e^{x_2}&-x_1e^{x_2}\end{pmatrix}.
$$

At $x_0$ every exponential equals $1$, so $F(x_0)=(0,1,3)^T$, $f(x_0)=\frac12(0+1+9)=5$ and

$$
J_F(x_0)=\begin{pmatrix}-1&1\\-1&0\\-1&-1\end{pmatrix},\qquad
\nabla f(x_0)=J_F^TF=\begin{pmatrix}0-1-3\\0+0-3\end{pmatrix}=\begin{pmatrix}-4\\-3\end{pmatrix}.
$$

Differentiating the written-out loss directly gives the same values. The example establishes $f(x_0)=5$ and $\nabla f(x_0)=(-4,-3)^T$, which we reuse below.

## The Hessian

Differentiating $\partial f/\partial x_i=\sum_j f_j\,\partial f_j/\partial x_i$ once more with respect to $x_k$, the product rule gives two sums,

$$
\frac{\partial^2 f}{\partial x_k\partial x_i}=\sum_{j=1}^m\frac{\partial f_j}{\partial x_i}\frac{\partial f_j}{\partial x_k}+\sum_{j=1}^m f_j\frac{\partial^2 f_j}{\partial x_k\partial x_i}.
$$

The first sum is entry $(i,k)$ of $J_F^TJ_F$, and the second is entry $(i,k)$ of $\sum_jf_j\nabla^2f_j$. Hence

$$
\nabla^2 f(x)=J_F(x)^TJ_F(x)+\sum_{j=1}^m f_j(x)\,\nabla^2 f_j(x).
$$

The first part is built from the Jacobian already used for the gradient. The second part needs the Hessians of all $m$ residuals. In the linear case every $\nabla^2f_j$ vanishes and $\nabla^2f=X^TX$.

**Example.** Continue at $x_0=(1,0)^T$. Multiplying the columns of $J_F(x_0)$ with each other gives $J_F^TJ_F=\begin{pmatrix}3&0\\0&2\end{pmatrix}$. Differentiating the first derivatives once more,

$$
\nabla^2 f_j(x)=\begin{pmatrix}0&-t_je^{x_2t_j}\\-t_je^{x_2t_j}&-x_1t_j^2e^{x_2t_j}\end{pmatrix},\qquad
\nabla^2 f_j(x_0)=\begin{pmatrix}0&-t_j\\-t_j&-t_j^2\end{pmatrix}.
$$

Here $f_1=0$, and $f_2=1$ sits at $t_2=0$ where its Hessian vanishes, so only $f_3=3$ at $t_3=1$ contributes,

$$
\sum_jf_j\nabla^2f_j(x_0)=3\begin{pmatrix}0&-1\\-1&-1\end{pmatrix},\qquad
\nabla^2 f(x_0)=\begin{pmatrix}3&0\\0&2\end{pmatrix}+\begin{pmatrix}0&-3\\-3&-3\end{pmatrix}=\begin{pmatrix}3&-3\\-3&-1\end{pmatrix}.
$$

Its determinant is $-3-9=-12<0$, so one eigenvalue is positive and one negative. The example establishes that the first part alone is positive definite while the single residual $f_3=3$ makes the full Hessian indefinite.

## Convexity of the sum of squares

By the Hessian test, $f$ is convex on $\mathbb R^n$ if and only if $\nabla^2 f(x)$ is positive semidefinite at every $x$. We examine the two parts separately.

**Proposition.** For every $m\times n$ matrix $J$, the matrix $J^TJ$ is positive semidefinite. It is positive definite if and only if the columns of $J$ are linearly independent.

**Proof.** For any $\xi\in\mathbb R^n$, $\xi^TJ^TJ\xi=(J\xi)^T(J\xi)=\|J\xi\|^2\ge0$, with equality exactly when $J\xi=0$. The vector $J\xi$ is the combination of the columns of $J$ with coefficients $\xi_i$, so $J\xi=0$ only for $\xi=0$ precisely when the columns are independent. In that case $\xi^TJ^TJ\xi>0$ for every $\xi\ne0$. With dependent columns some $\xi\ne0$ gives $\xi^TJ^TJ\xi=0$.

So the second part decides convexity. For a model linear in its parameters all $\nabla^2f_j$ vanish and $f$ is convex. When the residuals are small, as near a good fit, or the $f_j$ are nearly linear, each term $f_j\nabla^2f_j$ is small and the Hessian is close to $J_F^TJ_F$. A large residual on a curved $f_j$ can outweigh $J_F^TJ_F$ and make the Hessian indefinite, as in the previous example. A nonlinear least squares loss is therefore convex when the model is linear in its parameters, and for a nonlinear model typically only near a good fit.

**Counterexample.** Keep the data $(-1,1)$, $(0,2)$, $(1,4)$ but fix $x_1=1$, so that $m(x;t)=e^{xt}$ has the single parameter $x$ and

$$
f(x)=\tfrac12(1-e^{-x})^2+\tfrac12(2-1)^2+\tfrac12(4-e^x)^2 .
$$

The derivatives $f_j'=-t_je^{xt_j}$ and $f_j''=-t_j^2e^{xt_j}$ give $J_F^TJ_F=e^{-2x}+e^{2x}$ and $\sum_jf_jf_j''=(1-e^{-x})(-e^{-x})+(4-e^x)(-e^x)$. At $x=0$ the first part is $2$ and the second is $-1+1-4+1=-3$, so $f''(0)=-1<0$. Each squared residual is a composition of a convex square with a smooth model, yet the sum is not convex. A numerical solver places the minimizer near $x^*\approx1.37$ with $f''(x^*)\approx15.3>0$, so the loss is locally convex there.

## The Newton step

Inserting the gradient and Hessian into the Newton equation gives

$$
\Big(J_F^TJ_F+\sum_{j=1}^mf_j\nabla^2f_j\Big)p_k=-J_F^TF,
$$

with everything evaluated at $x_k$ and $x_{k+1}=x_k+p_k$. Both troubles of this step come from the second sum. It needs the Hessians of all $m$ residuals at every step. And it can make the Hessian indefinite, in which case the Newton step may point uphill.

**Example.** At $x_0=(1,0)^T$ for the exponential model, the Newton system $\nabla^2f(x_0)p=-\nabla f(x_0)$ reads $3p_1-3p_2=4$ and $-3p_1-p_2=3$. Adding the rows gives $-4p_2=7$, so $p_2=-\frac74$, and then $3p_1=4-\frac{21}4=-\frac54$, so $p_1=-\frac5{12}$. The slope is

$$
\nabla f(x_0)^Tp_0=(-4)\left(-\tfrac5{12}\right)+(-3)\left(-\tfrac74\right)=\tfrac{20}{12}+\tfrac{63}{12}=\tfrac{83}{12}>0 .
$$

The data rise faster than the model value $1$ at $x_0$, so both parameters should grow, as $-\nabla f(x_0)=(4,3)^T$ indicates, while the Newton step decreases both. The example establishes that the Newton step is an ascent direction here, so no line search along it can decrease $f$.

## The Gauss-Newton method

The first part $J_F^TJ_F$ comes for free with the gradient and is never indefinite. Gauss-Newton keeps it and drops the second sum.

**Definition.** The Gauss-Newton step $p_k^{GN}$ solves

$$
J_F(x_k)^TJ_F(x_k)\,p_k^{GN}=-J_F(x_k)^TF(x_k),
$$

and the next point is $x_{k+1}=x_k+\alpha_kp_k^{GN}$ with $\alpha_k$ from a line search.

Only the matrix changes. The right side is still $-\nabla f(x_k)$. With $\alpha_k=1$ every step is a Newton step with a cheaper Hessian.

### Linearized residuals

The same step arises from a second construction. Replace each residual by its first-order Taylor polynomial, $F(x_k+p)\approx F(x_k)+J_F(x_k)p$, and minimize the loss of the linearized residuals,

$$
\min_p\ \frac12\left\|F(x_k)+J_F(x_k)p\right\|^2 .
$$

This is the linear least squares problem $\frac12\|y-X\alpha\|^2$ with data $y=F(x_k)$, model matrix $X=-J_F(x_k)$ and unknowns $\alpha=p$. Its normal equations $X^TX\alpha=X^Ty$ read $J_F^TJ_Fp=-J_F^TF$, which is the Gauss-Newton equation. Each step therefore solves one linear least squares problem, and the second sum disappears because linearized residuals have no curvature. The resulting model of $f$ is convex, never a saddle. For a model linear in its parameters the linearization is exact, and with $\alpha_k=1$ one step lands on the least squares solution, since $X^TX(x_k+p)=X^Ty$.

### A descent direction

**Proposition.** If the columns of $J_F(x_k)$ are linearly independent and $\nabla f(x_k)\ne0$, then $p_k^{GN}$ is a descent direction, with $\nabla f(x_k)^Tp_k^{GN}=-\|J_Fp_k^{GN}\|^2<0$.

**Proof.** With $\nabla f=J_F^TF$ and $J_F^TF=-J_F^TJ_Fp_k^{GN}$ from the step equation,

$$
\nabla f(x_k)^Tp_k^{GN}=-\left(J_F^TJ_Fp_k^{GN}\right)^Tp_k^{GN}=-\left(p_k^{GN}\right)^TJ_F^TJ_F\,p_k^{GN}=-\left\|J_Fp_k^{GN}\right\|^2 .
$$

The step is nonzero because $\nabla f(x_k)\ne0$, and $J_F$ has independent columns, so $J_Fp_k^{GN}\ne0$ and the slope is negative.

Equivalently, $p_k^{GN}=-A_k\nabla f(x_k)$ with the positive definite $A_k=(J_F^TJ_F)^{-1}$. Unlike the Newton step, the Gauss-Newton step can always be handed to a line search under this rank assumption.

**Example.** At $x_0=(1,0)^T$ for the exponential model, $J_F^TJ_F=\operatorname{diag}(3,2)$ and $-\nabla f(x_0)=(4,3)^T$, so $p_0^{GN}=(\frac43,\frac32)^T$. Its slope is $-\frac{16}3-\frac92=-\frac{59}6<0$, and indeed $J_Fp_0^{GN}=(\frac16,-\frac86,-\frac{17}6)^T$ has squared norm $\frac{354}{36}=\frac{59}6$. Backtracking with $\hat\alpha=1$, factor $\frac12$ and Armijo constant $\frac14$ requires $f(x_0+\alpha p_0^{GN})\le5-\frac{59}{24}\alpha$. The full step to $(\frac73,\frac32)^T$ gives residuals about $(0.479,-0.333,-6.457)$ and $f\approx21.02>2.54$, so it fails. The half step to $(\frac53,\frac34)^T$ gives residuals about $(0.213,0.333,0.472)$ and $f\approx0.19\le3.77$, so $\alpha_0=\frac12$. The lecture reports a computer run from there with full steps accepted, which we reproduced numerically.

| $k$ | $x_k$ | $f(x_k)$ | $\alpha_k$ |
|---|---|---|---|
| 0 | $(1,0)$ | $5$ | $1/2$ |
| 1 | $(1.6667,0.7500)$ | $0.19$ | $1$ |
| 2 | $(2.0015,0.6827)$ | $8.1\times10^{-4}$ | $1$ |
| 3 | $(2.0001,0.6932)$ | $1.7\times10^{-8}$ | $1$ |
| 4 | $(2.0000,0.6931)$ | $2.9\times10^{-18}$ | |

The data lie exactly on $2e^{t\ln2}=2\cdot2^t$, so the iterates approach $x^*=(2,\ln2)^T$ with $f=0$. The example establishes that the Gauss-Newton direction descends where Newton's direction ascends, and that a line search is still needed for the first step, since the full step quadruples $f$.

### Small and large residuals

Dropping the second sum does not require a perfect fit. Gauss-Newton works well wherever the dropped sum is small relative to $J_F^TJ_F$, which happens for small residuals or nearly linear $f_j$. Away from that regime the step still descends whenever $J_F$ has independent columns, and the size of the residuals governs only the speed. With a perfect fit, $f_j(x^*)=0$ for all $j$, the matrix $J_F^TJ_F$ is the true Hessian at $x^*$, and near $x^*$ the convergence is quadratic as for Newton's method. With large residuals at the solution the dropped sum persists and the convergence is only linear, slower for larger residuals. With very large residuals it may fail to converge. The lecture illustrates this with a computer run from $x_0=(2,1)^T$ on the data above, where the distance to $x^*$ falls as $0.31$, $4.1\times10^{-2}$, $6.2\times10^{-4}$, $2.1\times10^{-7}$, and on the data $(-1,4)$, $(0,1)$, $(1,4)$, where the best fit is the constant $3$ with residuals $(1,-2,1)$ and the distance shrinks only by a factor of about $3$ per step. We reproduced both runs numerically. The convergence rates themselves are stated, not proved, in the lecture.

**Example.** Fit $m(x;t)=x_1/(1+x_2t)$ to $(0,4)$, $(1,2)$, $(2,1)$ from $x_0=(1,0)^T$. The derivatives are $\partial f_j/\partial x_1=-1/(1+x_2t_j)$ and $\partial f_j/\partial x_2=x_1t_j/(1+x_2t_j)^2$, so every entry of $J_F$ is minus a derivative of the model. At $x_0$ every denominator is $1$, giving

$$
F(x_0)=\begin{pmatrix}3\\1\\0\end{pmatrix},\quad
J_F(x_0)=\begin{pmatrix}-1&0\\-1&1\\-1&2\end{pmatrix},\quad
\nabla f(x_0)=\begin{pmatrix}-4\\1\end{pmatrix},\quad
J_F^TJ_F=\begin{pmatrix}3&-3\\-3&5\end{pmatrix},
$$

with $f(x_0)=5$. The columns of $J_F(x_0)$ are independent, and the leading minors $3$ and $15-9=6$ confirm that $J_F^TJ_F$ is positive definite. The Gauss-Newton system $3p_1-3p_2=4$, $-3p_1+5p_2=-1$ gives $2p_2=3$ after adding the rows, so $p_2=\frac32$ and $3p_1=4+\frac92$, that is $p_0^{GN}=(\frac{17}6,\frac32)^T$, with slope $-\frac{68}6+\frac96=-\frac{59}6<0$. The linearized residuals are $F+J_Fp_0^{GN}=(\frac16,-\frac26,\frac16)^T$, and $J_F^T(F+J_Fp_0^{GN})=(-\frac16+\frac26-\frac16,\ -\frac26+\frac26)^T=0$ confirms the normal equations. Their loss is $\frac12\cdot\frac6{36}=\frac1{12}$. The full step goes to $(\frac{23}6,\frac32)^T$, where the model takes the values $\frac{23}6,\frac{23}{15},\frac{23}{24}$, so

$$
F=\left(\tfrac16,\tfrac7{15},\tfrac1{24}\right)^T,\qquad f=\tfrac12\cdot\tfrac{400+3136+25}{14400}=\tfrac{1187}{9600}\approx0.124\le5-\tfrac{59}{24}\approx2.54 .
$$

The full step passes Armijo. For comparison, the Newton step from $x_0$ is $(2,1)^T$ with $f=\frac58$, since here $\nabla^2f(x_0)=\begin{pmatrix}3&-2\\-2&3\end{pmatrix}$ happens to be positive definite. The example establishes that one Gauss-Newton step reduces $f$ from $5$ to about $0.124$, below Newton's $\frac58$ and close to the linearized prediction $\frac1{12}\approx0.083$.

## The Levenberg-Marquardt method

When the residuals stay large and the start is far from a good fit, Gauss-Newton trusts the linearized residuals however far the step goes, as the quadrupled loss above showed. Where a column of $J_F$ is zero or nearly zero, $J_F^TJ_F$ is singular or nearly singular, and the Gauss-Newton step is not unique or is huge. Levenberg-Marquardt addresses both problems.

**Definition.** The Levenberg-Marquardt step $p_k^{LM}$ replaces the second sum of the Hessian by $\lambda_kI$ with a chosen $\lambda_k\ge0$,

$$
\left(J_F(x_k)^TJ_F(x_k)+\lambda_kI\right)p_k^{LM}=-J_F(x_k)^TF(x_k).
$$

This replacement is a design choice, not an approximation claim about $f$. Gauss-Newton puts $0$ in place of the second sum, and Levenberg-Marquardt puts $\lambda_kI$.

### Always a descent step

For $\lambda_k>0$ and every $\xi\ne0$,

$$
\xi^T\left(J_F^TJ_F+\lambda_kI\right)\xi=\|J_F\xi\|^2+\lambda_k\|\xi\|^2\ge\lambda_k\|\xi\|^2>0,
$$

so the matrix is positive definite whatever $J_F$ is, including flat directions where $J_F\xi=0$. The system then has exactly one solution, and since $p_k^{LM}=-A_k\nabla f(x_k)$ with positive definite $A_k=(J_F^TJ_F+\lambda_kI)^{-1}$, the step is a descent direction at every nonstationary point.

**Example.** For the exponential model and data, start at $x=(0,0)^T$. The model is identically zero, so $F=(1,2,4)^T$, and $J_F$ has first column $(-1,-1,-1)^T$ and second column $0$. Then $J_F^TJ_F=\operatorname{diag}(3,0)$ and $\nabla f=(-7,0)^T$. The Gauss-Newton system reads $3p_1=7$ and $0\cdot p_2=0$, so $p_2$ is undetermined. The model $0\cdot e^{x_2t}$ does not feel $x_2$, so the data cannot say how to change it. With $\lambda=1$ the system $4p_1=7$, $p_2=0$ gives the unique step $(\frac74,0)^T$. At $(\frac74,0)^T$ the model is the constant $\frac74$ and $f=\frac12\cdot\frac{9+1+81}{16}=\frac{91}{32}$, down from $\frac{21}2$. The example establishes that damping produces a unique descent step where Gauss-Newton is not defined uniquely.

### Between Gauss-Newton and steepest descent

For $\lambda_k=0$ the system is the Gauss-Newton system. For large $\lambda_k$, $J_F^TJ_F+\lambda_kI\approx\lambda_kI$ and

[[NewtonGNLM]]

$$
p_k^{LM}\approx-\frac1{\lambda_k}J_F^TF=-\frac1{\lambda_k}\nabla f(x_k),
$$

a short steepest descent step. In between, a larger $\lambda_k$ gives a shorter step. One number thus controls both how far the step goes and how far it turns from the Gauss-Newton direction towards $-\nabla f$. For the exponential example at $x_0=(1,0)^T$ the matrix is diagonal and $p(\lambda)=\left(\frac4{3+\lambda},\frac3{2+\lambda}\right)^T$. Its length falls from $2.01$ at $\lambda=0$ to $1.41$ at $\lambda=1$, $0.40$ at $\lambda=10$ and $0.049$ at $\lambda=100$, and the ratio $p_2/p_1$ moves from $\frac98$ towards the $\frac34$ of $-\nabla f(x_0)$.

### Levenberg-Marquardt as a trust-region step

Expanding the loss of the linearized residuals,

$$
f_q(p)=\tfrac12(F+J_Fp)^T(F+J_Fp)=f(x_k)+\nabla f(x_k)^Tp+\tfrac12p^TJ_F^TJ_Fp ,
$$

which is the quadratic model of the trust-region chapter with $J_F^TJ_F$ in place of the Hessian. The global minimizer of $f_q$ over $\|p\|\le\Delta_k$ is characterized by $(J_F^TJ_F+\lambda I)p^*=-J_F^TF$, $\lambda\ge0$, $\lambda(\Delta_k-\|p^*\|)=0$ and $J_F^TJ_F+\lambda I\succeq0$. The last condition holds automatically for every $\lambda\ge0$.

**Proposition.** For $\lambda_k>0$, the step $p_k^{LM}$ is the global minimizer of $f_q$ over the ball of radius $\Delta_k=\|p_k^{LM}\|$.

**Proof.** With $p^*=p_k^{LM}$ and $\lambda=\lambda_k$, the first condition is the defining equation, $\lambda>0$, complementarity holds because $\|p^*\|=\Delta_k$, and semidefiniteness holds as noted. The sufficiency direction of the trust-region theorem gives the claim.

Gauss-Newton thus places a line search on top of the cheap Hessian, and Levenberg-Marquardt places a trust region around it. In place of the radius one adjusts $\lambda_k$ by the ratio $r_k=\frac{f(x_k)-f(x_k+p_k)}{f_q(0)-f_q(p_k)}$, where $f_q(0)=f(x_k)$. With thresholds $\frac14$ and $\frac34$ the lecture uses the following rule. If $r_k\le\frac14$, reject the step and set $\lambda_{k+1}=2\lambda_k$, which shortens the next step like a smaller radius. If $\frac14<r_k<\frac34$, accept and keep $\lambda_{k+1}=\lambda_k$. If $r_k\ge\frac34$, accept and set $\lambda_{k+1}=\lambda_k/2$, which moves the next step towards Gauss-Newton like a larger radius. Near a solution with small residuals the ratio stays close to $1$, so $\lambda_k$ keeps halving and the method inherits the fast local convergence of Gauss-Newton. The system is also the ridge equation $(X^TX+\lambda I)\alpha=X^Ty$ with $X=-J_F$, $y=F$, $\alpha=p$, so each step is ridge regression on the linearized residuals.

**Example.** Start Levenberg-Marquardt for the exponential model at $x_0=(1,0)^T$ with $\lambda_0=\frac12$. The system $\frac72p_1=4$, $\frac52p_2=3$ gives $p_0=(\frac87,\frac65)^T=(\frac{40}{35},\frac{42}{35})^T$. The linearized residuals are $F+J_Fp_0=(\frac2{35},-\frac5{35},\frac{23}{35})^T$, so $f_q(p_0)=\frac12\cdot\frac{4+25+529}{1225}=\frac{279}{1225}\approx0.228$ and the predicted reduction is about $4.772$. At the trial point $(\frac{15}7,\frac65)^T$ the residuals are about $(0.355,-0.143,-3.115)$ and $f\approx4.923$. Hence $r_0\approx\frac{0.077}{4.772}\approx0.016\le\frac14$, the step is rejected and $\lambda_1=1$.

Still at $x_0$, the system $4p_1=4$, $3p_2=3$ gives $p_1=(1,1)^T$. The linearized residuals are $(0,0,1)^T$, so $f_q(p_1)=\frac12$ and the predicted reduction is $\frac92$. At $(2,1)^T$ the residuals are about $(0.264,0,-1.437)$ and $f\approx1.067$, so $r_1\approx\frac{3.933}{4.5}\approx0.874\ge\frac34$. The step is accepted, $x_2=(2,1)^T$ and $\lambda_2=\frac12$. Doubling $\lambda$ shortened the step from $\|p_0\|\approx1.66$ to $\|p_1\|=\sqrt2\approx1.41$, and that was enough. The lecture reports the continuation, in which every later ratio is close to $1$ and $\lambda_k$ halves each time.

| $k$ | $x_k$ | $\lambda_k$ | $f(x_k)$ | $r_k$ |
|---|---|---|---|---|
| 0 | $(1,0)$ | $1/2$ | $5$ | $0.016$, reject |
| 1 | $(1,0)$ | $1$ | $5$ | $0.874$, accept |
| 2 | $(2,1)$ | $1/2$ | $1.07$ | $0.986$, accept |
| 3 | $(1.9941,0.7412)$ | $1/4$ | $1.8\times10^{-2}$ | $0.999$, accept |
| 4 | $(1.9978,0.6956)$ | $1/8$ | $2.4\times10^{-5}$ | $1.000$, accept |
| 5 | $(1.9998,0.6933)$ | $1/16$ | $3.9\times10^{-8}$ | $1.000$, accept |
| 6 | $(2.0000,0.6932)$ | $1/32$ | $5.4\times10^{-11}$ | |

The example establishes that one rejection followed by halving of $\lambda$ drives the iterates to $x^*=(2,\ln2)^T$. We reproduced the tabulated values numerically.

The next chapter, [Quasi-Newton Methods](/notes/quasi-newton/), removes the remaining cost of second derivatives in general problems by learning curvature from changes in the gradient.
