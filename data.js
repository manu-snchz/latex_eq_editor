/* Datos: paleta de símbolos y biblioteca de ecuaciones.
   En los fragmentos: "@@" = cursor / texto seleccionado · "{}" = hueco (Tab salta al siguiente) */
(() => {
const R = String.raw;
const list = s => s.trim().split(/\s+/);
const bs = s => list(s).map(n => '\\' + n);

const PALETTE = [
  { id: 'basic', name: 'Básico', groups: [
    [ 'x^{@@}', 'x_{@@}', 'x_{@@}^{}', R`\frac{@@}{}`, R`\dfrac{@@}{}`, R`\sqrt{@@}`, R`\sqrt[{}]{@@}`, R`\binom{@@}{}`, R`e^{@@}`, R`\log_{@@}`, R`\ln @@`, R`|@@|` ],
    [ R`\left(@@\right)`, R`\left[@@\right]`, R`\left\{@@\right\}`, R`\left|@@\right|`, R`\left\|@@\right\|`, R`\left\langle @@\right\rangle`, R`\left\lfloor @@\right\rfloor`, R`\left\lceil @@\right\rceil` ],
    [ R`\sum_{i=1}^{n} @@`, R`\prod_{i=1}^{n} @@`, R`\int_{a}^{b} @@\,dx`, R`\iint_{D} @@`, R`\iiint_{V} @@`, R`\oint_{C} @@`, R`\lim_{x\to\infty} @@`, R`\bigcup_{i=1}^{n} @@`, R`\bigcap_{i=1}^{n} @@` ],
    [ R`\frac{d@@}{dx}`, R`\frac{d^{2}@@}{dx^{2}}`, R`\frac{\partial @@}{\partial x}`, R`\frac{\partial^{2} @@}{\partial x\,\partial y}`, R`@@'`, R`@@''`, R`f^{(n)}(x)` ],
  ]},
  { id: 'greek', name: 'Griegas', groups: [
    bs('alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi varpi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega'),
    bs('Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega'),
  ]},
  { id: 'ops', name: 'Operadores', groups: [
    bs('pm mp times div cdot ast star circ bullet oplus ominus otimes odot oslash dagger ddagger'),
    bs('cup cap setminus wedge vee neg uplus sqcup sqcap bigoplus bigotimes'),
    bs('nabla partial infty hbar ell Re Im angle prime dots cdots vdots ddots'),
    [R`\sqrt{@@}`, R`\sum`, R`\prod`, R`\coprod`, R`\int`, R`\oint`, R`\lim`, R`\sup`, R`\inf`, R`\max`, R`\min`],
  ]},
  { id: 'rel', name: 'Relaciones', groups: [
    ['=', R`\neq`, R`\approx`, R`\sim`, R`\simeq`, R`\cong`, R`\equiv`, R`\not\equiv`, R`\doteq`, R`\propto`, R`\asymp`],
    ['<', '>', R`\leq`, R`\geq`, R`\ll`, R`\gg`, R`\lll`, R`\ggg`, R`\leqslant`, R`\geqslant`, R`\nless`, R`\ngtr`, R`\nleq`, R`\ngeq`],
    [R`\perp`, R`\parallel`, R`\nparallel`, R`\mid`, R`\nmid`, R`\prec`, R`\succ`, R`\preceq`, R`\succeq`, R`\vdash`, R`\models`, R`\smile`, R`\frown`],
  ]},
  { id: 'arrows', name: 'Flechas', groups: [
    bs('to gets leftrightarrow Rightarrow Leftarrow Leftrightarrow mapsto longrightarrow longleftarrow longleftrightarrow Longrightarrow Longleftarrow Longleftrightarrow longmapsto'),
    bs('uparrow downarrow updownarrow Uparrow Downarrow Updownarrow nearrow searrow nwarrow swarrow'),
    bs('hookrightarrow hookleftarrow rightleftharpoons leftrightharpoons rightharpoonup rightharpoondown leadsto curvearrowright circlearrowleft nrightarrow nLeftarrow'),
    [R`\xrightarrow{@@}`, R`\xleftarrow{@@}`, R`\overset{@@}{=}`, R`\underset{@@}{=}`, R`\overset{def}{=}`, R`\stackrel{@@}{\longrightarrow}`],
  ]},
  { id: 'sets', name: 'Conjuntos y lógica', groups: [
    bs('in notin ni subset subseteq supset supseteq subsetneq supsetneq emptyset varnothing'),
    bs('forall exists nexists land lor lnot implies iff therefore because top bot vdash models'),
    [R`\mathbb{N}`, R`\mathbb{Z}`, R`\mathbb{Q}`, R`\mathbb{R}`, R`\mathbb{C}`, R`\mathbb{P}`, R`\mathbb{E}`, R`\mathbb{K}`, R`\mathbb{F}`, R`\aleph`, R`\mathcal{P}`],
    [R`\{ @@ \}`, R`\{ x \mid @@ \}`, R`A\times B`, R`A\setminus B`, R`A\cup B`, R`A\cap B`, R`\overline{A}`, R`A^{c}`, R`|A|`, R`a\equiv b \pmod{n}`],
  ]},
  { id: 'funcs', name: 'Funciones', groups: [
    bs('sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh coth'),
    bs('ln log exp lim limsup liminf max min sup inf arg deg det dim ker gcd hom Pr'),
    [R`\log_{@@}`, R`\sin^{2}`, R`\cos^{2}`, R`\operatorname{@@}`, R`\operatorname{sgn}`, R`\operatorname{Re}`, R`\operatorname{Im}`, R`\operatorname{tr}`, R`\operatorname{rank}`, R`\operatorname{arcsinh}`, R`\operatorname{sinc}`, R`a\bmod n`, R`\pmod{@@}`, R`\mod{@@}`, R`\operatorname*{argmax}_{x}`, R`\operatorname*{argmin}_{x}`],
    [R`f(x)`, R`f'(x)`, R`f^{-1}(x)`, R`f\colon A\to B`, R`g\circ f`, R`\lfloor x\rfloor`, R`\lceil x\rceil`, R`\{x\}`, R`n!`, R`\binom{n}{k}`],
  ]},
  { id: 'accents', name: 'Acentos y fuentes', groups: [
    [R`\hat{@@}`, R`\widehat{@@}`, R`\bar{@@}`, R`\overline{@@}`, R`\underline{@@}`, R`\vec{@@}`, R`\overrightarrow{@@}`, R`\overleftarrow{@@}`, R`\dot{@@}`, R`\ddot{@@}`, R`\dddot{@@}`, R`\tilde{@@}`, R`\widetilde{@@}`, R`\check{@@}`, R`\acute{@@}`, R`\grave{@@}`, R`\breve{@@}`],
    [R`\mathbb{@@}`, R`\mathcal{@@}`, R`\mathfrak{@@}`, R`\mathbf{@@}`, R`\boldsymbol{@@}`, R`\mathrm{@@}`, R`\mathit{@@}`, R`\mathsf{@@}`, R`\mathtt{@@}`, R`\text{@@}`, R`\textbf{@@}`, R`\textit{@@}`],
    [R`\cancel{@@}`, R`\bcancel{@@}`, R`\xcancel{@@}`, R`\boxed{@@}`, R`\underbrace{@@}_{}`, R`\overbrace{@@}^{}`, R`\overset{}{@@}`, R`\underset{}{@@}`, R`\phantom{@@}`, R`\not@@`],
    [R`\hat{\imath}`, R`\hat{\jmath}`, R`\hat{k}`, R`\imath`, R`\jmath`, R`\mathbf{i}`, R`\mathbf{j}`, R`\mathbf{k}`, R`\mathbf{r}`, R`\mathbf{F}`, R`\mathbf{E}`, R`\mathbf{B}`],
  ]},
  { id: 'delims', name: 'Delimitadores', groups: [
    ['(', ')', '[', ']', R`\{`, R`\}`, R`\langle`, R`\rangle`, '|', R`\|`, R`\lfloor`, R`\rfloor`, R`\lceil`, R`\rceil`, R`\lvert`, R`\rvert`, R`\lVert`, R`\rVert`],
    [R`\left( @@ \right)`, R`\left[ @@ \right]`, R`\left\{ @@ \right.`, R`\left. @@ \right\}`, R`\left\langle @@ \right\rangle`, R`\left| @@ \right|`, R`\left\| @@ \right\|`, R`\left. @@ \right|_{x=a}`, R`\left. @@ \right|_{a}^{b}`],
    [R`\big( @@ \big)`, R`\Big( @@ \Big)`, R`\bigg( @@ \bigg)`, R`\Bigg( @@ \Bigg)`, R`\big[ @@ \big]`, R`\Big[ @@ \Big]`, R`\big\{ @@ \big\}`, R`\Big\{ @@ \Big\}`],
    [R`\bra{@@}`, R`\ket{@@}`, R`\braket{@@}{}`, R`\langle @@ |`, R`| @@ \rangle`, R`\langle @@ | {} \rangle`, R`\left\langle @@ \middle| {} \right\rangle`],
  ]},
  { id: 'calc', name: 'Cálculo', groups: [
    [R`\int @@\,dx`, R`\int_{a}^{b} @@\,dx`, R`\int_{-\infty}^{\infty} @@\,dx`, R`\int_{0}^{\infty} @@\,dx`, R`\iint_{D} @@\,dA`, R`\iiint_{V} @@\,dV`, R`\oint_{C} @@\cdot d\mathbf{r}`, R`\left[ @@ \right]_{a}^{b}`],
    [R`\lim_{x\to a} @@`, R`\lim_{x\to 0} @@`, R`\lim_{x\to\infty} @@`, R`\lim_{n\to\infty} @@`, R`\lim_{x\to a^{+}} @@`, R`\lim_{x\to a^{-}} @@`, R`\sum_{n=0}^{\infty} @@`, R`\sum_{n=1}^{\infty} @@`, R`\sum_{k=0}^{n} @@`, R`\prod_{k=1}^{n} @@`],
    [R`\frac{d}{dx}@@`, R`\frac{dy}{dx}`, R`\frac{d^{2}y}{dx^{2}}`, R`\frac{d^{n}y}{dx^{n}}`, R`\frac{\partial f}{\partial x}`, R`\frac{\partial^{2} f}{\partial x^{2}}`, R`\frac{\partial^{2} f}{\partial x\partial y}`, R`\dot{x}`, R`\ddot{x}`, R`y'`, R`y''`],
    [R`\nabla`, R`\nabla f`, R`\nabla\cdot\mathbf{F}`, R`\nabla\times\mathbf{F}`, R`\nabla^{2}f`, R`\Delta`, R`d\mathbf{r}`, R`\mathrm{d}x`, R`\mathrm{d}t`, R`\delta`, R`\varepsilon`, R`\Delta x`],
  ]},
  { id: 'struct', name: 'Estructuras', groups: [
    [R`\begin{pmatrix} @@ & {} \\ {} & {} \end{pmatrix}`, R`\begin{bmatrix} @@ & {} \\ {} & {} \end{bmatrix}`, R`\begin{vmatrix} @@ & {} \\ {} & {} \end{vmatrix}`, R`\begin{pmatrix} @@ & {} & {} \\ {} & {} & {} \\ {} & {} & {} \end{pmatrix}`, R`\begin{pmatrix} @@ \\ {} \\ {} \end{pmatrix}`, R`\begin{pmatrix} @@ & {} & {} \end{pmatrix}`],
    [R`\begin{cases} @@ & \text{si } {} \\ {} & \text{si } {} \end{cases}`, R`\begin{aligned} @@ &= {} \\ &= {} \end{aligned}`, R`\left\{\begin{aligned} @@ &= {} \\ {} &= {} \end{aligned}\right.`, R`\begin{array}{c|c} @@ & {} \\ \hline {} & {} \end{array}`, R`\begin{matrix} @@ & {} \\ {} & {} \end{matrix}`, R`\substack{@@ \\ {}}`],
    [R`\boxed{@@}`, R`\underbrace{@@}_{\text{}}`, R`\overbrace{@@}^{\text{}}`, R`\overset{!}{=}`, R`\ddots`, R`\vdots`, R`\cdots`],
  ]},
  { id: 'phys', name: 'Física e ingeniería', groups: [
    [R`\vec{F}=m\vec{a}`, R`\vec{v}`, R`\vec{r}`, R`\hbar`, R`\mu_0`, R`\varepsilon_0`, R`\Omega`, R`\Phi_B`, R`\rho`, R`\sigma`, R`\lambda`, R`\omega`],
    [R`\mathrm{j}\omega`, R`e^{\mathrm{j}\omega t}`, R`e^{-st}`, R`\mathcal{F}\{@@\}`, R`\mathcal{L}\{@@\}`, R`\mathcal{Z}\{@@\}`, R`\delta(t)`, R`u(t)`, R`\mathrm{rect}\left(@@\right)`, R`\mathrm{sinc}(@@)`, R`H(s)`, R`H(\mathrm{j}\omega)`, R`|H|`, R`\angle H`],
    [R`\mathrm{V}`, R`\mathrm{A}`, R`\mathrm{W}`, R`\Omega`, R`\mathrm{Hz}`, R`\mathrm{F}`, R`\mathrm{H}`, R`\mathrm{m/s}`, R`\mathrm{kg}`, R`\mathrm{N}`, R`\mathrm{J}`, R`\mathrm{K}`, R`\mathrm{dB}`, R`\,\mathrm{@@}`, R`\times 10^{@@}`, R`^{\circ}\mathrm{C}`],
    [R`\langle @@ \rangle`, R`\hat{H}`, R`\hat{p}`, R`\Psi`, R`|\psi\rangle`, R`\langle\phi|\psi\rangle`, R`\hat{H}\psi=E\psi`, R`[\hat{x},\hat{p}]=i\hbar`],
  ]},
  { id: 'chem', name: 'Química', groups: [
    [R`\ce{@@}`, R`\ce{H2O}`, R`\ce{CO2}`, R`\ce{H2SO4}`, R`\ce{NaCl}`, R`\ce{Ca^2+}`, R`\ce{SO4^2-}`, R`\ce{^{14}C}`, R`\ce{^{238}_{92}U}`],
    [R`\ce{A + B -> C}`, R`\ce{A <=> B}`, R`\ce{A <-> B}`, R`\ce{A ->[@@] B}`, R`\ce{A ->[\Delta] B}`, R`\ce{A ->[H2O][cat.] B}`, R`\ce{A v}`, R`\ce{A ^}`],
    [R`[\ce{H+}]`, R`\mathrm{pH}`, R`K_{c}`, R`K_{a}`, R`\Delta H`, R`\Delta G`, R`\Delta S`, R`E^{\circ}`, R`n\,\mathrm{mol}`, R`\mathrm{mol/L}`],
  ]},
  { id: 'format', name: 'Formato y espacios', groups: [
    [ {t: 'espacio fino', ins: R`\,`}, {t: 'espacio medio', ins: R`\:`}, {t: 'espacio grande', ins: R`\;`}, {t: 'quad', ins: R`\quad `}, {t: 'qquad', ins: R`\qquad `}, {t: 'espacio negativo', ins: R`\!`}, {t: 'espacio \\hspace', ins: R`\hspace{1em}`} ],
    [ {t: 'salto de línea', ins: R` \\ ` + '\n'}, {t: 'alinear &', ins: '&'}, {t: 'etiqueta \\tag', ins: R`\tag{@@}`}, {t: 'texto', ins: R`\text{@@}`}, {t: 'texto "si"', ins: R`\text{ si }`}, {t: 'texto "y"', ins: R`\text{ y }`}, {t: 'texto "o"', ins: R`\text{ o }`} ],
    [ {t: 'displaystyle', ins: R`{\displaystyle @@}`}, {t: 'textstyle', ins: R`{\textstyle @@}`}, {t: 'scriptstyle', ins: R`{\scriptstyle @@}`}, {t: '\\hline', ins: R`\hline `}, {t: '\\cdots', ins: R`\cdots`}, {t: '\\ldots', ins: R`\ldots`} ],
  ]},
];

const EQUATIONS = [
  /* ---------- Álgebra ---------- */
  ['Álgebra', 'Fórmula cuadrática', R`x=\frac{-b\pm\sqrt{b^{2}-4ac}}{2a}`],
  ['Álgebra', 'Binomio de Newton', R`(a+b)^{n}=\sum_{k=0}^{n}\binom{n}{k}a^{n-k}b^{k}`],
  ['Álgebra', 'Cuadrado de una suma', R`(a+b)^{2}=a^{2}+2ab+b^{2}`],
  ['Álgebra', 'Diferencia de cuadrados', R`a^{2}-b^{2}=(a-b)(a+b)`],
  ['Álgebra', 'Suma de una progresión aritmética', R`S_n=\frac{n\,(a_1+a_n)}{2}`],
  ['Álgebra', 'Suma de una progresión geométrica', R`S_n=a_1\,\frac{1-r^{n}}{1-r}`],
  ['Álgebra', 'Serie geométrica infinita', R`\sum_{k=0}^{\infty}r^{k}=\frac{1}{1-r},\qquad |r|<1`],
  ['Álgebra', 'Cambio de base del logaritmo', R`\log_{b}x=\frac{\ln x}{\ln b}`],
  ['Álgebra', 'Propiedades del logaritmo', R`\log(xy)=\log x+\log y,\qquad \log x^{n}=n\log x`],
  ['Álgebra', 'Identidad de Euler', R`e^{i\pi}+1=0`],
  ['Álgebra', 'Fórmula de Euler', R`e^{i\theta}=\cos\theta+i\sin\theta`],
  ['Álgebra', 'Fórmula de De Moivre', R`(\cos\theta+i\sin\theta)^{n}=\cos n\theta+i\sin n\theta`],
  ['Álgebra', 'Valor absoluto', R`|x|=\begin{cases} x & \text{si } x\ge 0 \\ -x & \text{si } x<0 \end{cases}`],
  ['Álgebra', 'Número combinatorio', R`\binom{n}{k}=\frac{n!}{k!\,(n-k)!}`],
  ['Álgebra', 'Factorial', R`n!=\prod_{k=1}^{n}k`],
  ['Álgebra', 'Módulo de un complejo', R`|z|=\sqrt{a^{2}+b^{2}},\qquad z=a+bi`],

  /* ---------- Trigonometría ---------- */
  ['Trigonometría', 'Identidad pitagórica', R`\sin^{2}\theta+\cos^{2}\theta=1`],
  ['Trigonometría', 'Seno de la suma', R`\sin(\alpha\pm\beta)=\sin\alpha\cos\beta\pm\cos\alpha\sin\beta`],
  ['Trigonometría', 'Coseno de la suma', R`\cos(\alpha\pm\beta)=\cos\alpha\cos\beta\mp\sin\alpha\sin\beta`],
  ['Trigonometría', 'Ángulo doble', R`\sin 2\theta=2\sin\theta\cos\theta,\qquad \cos 2\theta=\cos^{2}\theta-\sin^{2}\theta`],
  ['Trigonometría', 'Tangente', R`\tan\theta=\frac{\sin\theta}{\cos\theta}`],
  ['Trigonometría', 'Teorema del seno', R`\frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}=2R`],
  ['Trigonometría', 'Teorema del coseno', R`c^{2}=a^{2}+b^{2}-2ab\cos C`],
  ['Trigonometría', 'Seno hiperbólico', R`\sinh x=\frac{e^{x}-e^{-x}}{2},\qquad \cosh x=\frac{e^{x}+e^{-x}}{2}`],
  ['Trigonometría', 'Producto a suma', R`\sin\alpha\sin\beta=\tfrac{1}{2}\left[\cos(\alpha-\beta)-\cos(\alpha+\beta)\right]`],

  /* ---------- Geometría ---------- */
  ['Geometría', 'Teorema de Pitágoras', R`a^{2}+b^{2}=c^{2}`],
  ['Geometría', 'Área del círculo', R`A=\pi r^{2}`],
  ['Geometría', 'Longitud de la circunferencia', R`L=2\pi r`],
  ['Geometría', 'Volumen de la esfera', R`V=\frac{4}{3}\pi r^{3}`],
  ['Geometría', 'Superficie de la esfera', R`S=4\pi r^{2}`],
  ['Geometría', 'Volumen del cono', R`V=\frac{1}{3}\pi r^{2}h`],
  ['Geometría', 'Fórmula de Herón', R`A=\sqrt{s(s-a)(s-b)(s-c)},\qquad s=\frac{a+b+c}{2}`],
  ['Geometría', 'Distancia entre dos puntos', R`d=\sqrt{(x_2-x_1)^{2}+(y_2-y_1)^{2}}`],
  ['Geometría', 'Circunferencia', R`(x-a)^{2}+(y-b)^{2}=r^{2}`],
  ['Geometría', 'Elipse', R`\frac{x^{2}}{a^{2}}+\frac{y^{2}}{b^{2}}=1`],
  ['Geometría', 'Recta punto-pendiente', R`y-y_0=m\,(x-x_0)`],
  ['Geometría', 'Distancia de un punto a una recta', R`d=\frac{|Ax_0+By_0+C|}{\sqrt{A^{2}+B^{2}}}`],

  /* ---------- Cálculo ---------- */
  ['Cálculo', 'Definición de derivada', R`f'(x)=\lim_{h\to 0}\frac{f(x+h)-f(x)}{h}`],
  ['Cálculo', 'Regla de la cadena', R`\frac{dy}{dx}=\frac{dy}{du}\cdot\frac{du}{dx}`],
  ['Cálculo', 'Regla del producto', R`(fg)'=f'g+fg'`],
  ['Cálculo', 'Regla del cociente', R`\left(\frac{f}{g}\right)'=\frac{f'g-fg'}{g^{2}}`],
  ['Cálculo', 'Teorema fundamental del cálculo', R`\int_{a}^{b}f(x)\,dx=F(b)-F(a)`],
  ['Cálculo', 'Integración por partes', R`\int u\,dv=uv-\int v\,du`],
  ['Cálculo', 'Integral gaussiana', R`\int_{-\infty}^{\infty}e^{-x^{2}}\,dx=\sqrt{\pi}`],
  ['Cálculo', 'Serie de Taylor', R`f(x)=\sum_{n=0}^{\infty}\frac{f^{(n)}(a)}{n!}\,(x-a)^{n}`],
  ['Cálculo', 'Serie de Maclaurin de e^x', R`e^{x}=\sum_{n=0}^{\infty}\frac{x^{n}}{n!}=1+x+\frac{x^{2}}{2!}+\cdots`],
  ['Cálculo', 'Límite notable', R`\lim_{x\to 0}\frac{\sin x}{x}=1`],
  ['Cálculo', 'Número e como límite', R`e=\lim_{n\to\infty}\left(1+\frac{1}{n}\right)^{n}`],
  ['Cálculo', 'Definición ε-δ de límite', R`\lim_{x\to a}f(x)=L \iff \forall\varepsilon>0\;\exists\delta>0:\;0<|x-a|<\delta\Rightarrow|f(x)-L|<\varepsilon`],
  ['Cálculo', 'Regla de L\'Hôpital', R`\lim_{x\to a}\frac{f(x)}{g(x)}=\lim_{x\to a}\frac{f'(x)}{g'(x)}`],
  ['Cálculo', 'Gradiente', R`\nabla f=\left(\frac{\partial f}{\partial x},\frac{\partial f}{\partial y},\frac{\partial f}{\partial z}\right)`],
  ['Cálculo', 'Laplaciano', R`\nabla^{2}f=\frac{\partial^{2}f}{\partial x^{2}}+\frac{\partial^{2}f}{\partial y^{2}}+\frac{\partial^{2}f}{\partial z^{2}}`],
  ['Cálculo', 'Teorema de Green', R`\oint_{C}(L\,dx+M\,dy)=\iint_{D}\left(\frac{\partial M}{\partial x}-\frac{\partial L}{\partial y}\right)dA`],
  ['Cálculo', 'Teorema de la divergencia', R`\iiint_{V}(\nabla\cdot\mathbf{F})\,dV=\oint_{S}\mathbf{F}\cdot d\mathbf{S}`],
  ['Cálculo', 'Teorema de Stokes', R`\oint_{C}\mathbf{F}\cdot d\mathbf{r}=\iint_{S}(\nabla\times\mathbf{F})\cdot d\mathbf{S}`],
  ['Cálculo', 'EDO lineal de primer orden', R`y'+p(x)\,y=q(x)\;\Rightarrow\; y=e^{-\int p\,dx}\left(\int q\,e^{\int p\,dx}dx+C\right)`],
  ['Cálculo', 'Serie de Fourier', R`f(x)=\frac{a_0}{2}+\sum_{n=1}^{\infty}\left[a_n\cos(nx)+b_n\sin(nx)\right]`],
  ['Cálculo', 'Suma de Basilea', R`\sum_{n=1}^{\infty}\frac{1}{n^{2}}=\frac{\pi^{2}}{6}`],

  /* ---------- Álgebra lineal ---------- */
  ['Álgebra lineal', 'Determinante 2×2', R`\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc`],
  ['Álgebra lineal', 'Producto de matrices', R`(AB)_{ij}=\sum_{k=1}^{n}a_{ik}\,b_{kj}`],
  ['Álgebra lineal', 'Autovalores y autovectores', R`A\mathbf{v}=\lambda\mathbf{v}`],
  ['Álgebra lineal', 'Polinomio característico', R`\det(A-\lambda I)=0`],
  ['Álgebra lineal', 'Matriz inversa', R`A^{-1}=\frac{1}{\det A}\,\operatorname{adj}(A)`],
  ['Álgebra lineal', 'Sistema lineal', R`A\mathbf{x}=\mathbf{b}\;\Rightarrow\;\mathbf{x}=A^{-1}\mathbf{b}`],
  ['Álgebra lineal', 'Regla de Cramer', R`x_i=\frac{\det A_i}{\det A}`],
  ['Álgebra lineal', 'Producto escalar', R`\vec{a}\cdot\vec{b}=|\vec{a}|\,|\vec{b}|\cos\theta=\sum_{i}a_ib_i`],
  ['Álgebra lineal', 'Producto vectorial', R`\vec{a}\times\vec{b}=\begin{vmatrix}\hat{\imath}&\hat{\jmath}&\hat{k}\\a_1&a_2&a_3\\b_1&b_2&b_3\end{vmatrix}`],
  ['Álgebra lineal', 'Desigualdad de Cauchy-Schwarz', R`|\langle u,v\rangle|\le\|u\|\,\|v\|`],
  ['Álgebra lineal', 'Matriz de rotación', R`R(\theta)=\begin{pmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{pmatrix}`],
  ['Álgebra lineal', 'Matriz identidad 3×3', R`I_3=\begin{pmatrix}1&0&0\\0&1&0\\0&0&1\end{pmatrix}`],
  ['Álgebra lineal', 'Diagonalización', R`A=PDP^{-1},\qquad D=\operatorname{diag}(\lambda_1,\dots,\lambda_n)`],
  ['Álgebra lineal', 'Núcleo de una aplicación',R`\ker(f) = \left\{ v \in V \mid f(v) = 0\right\}`],

  /* ---------- Probabilidad y estadística ---------- */
  ['Probabilidad', 'Teorema de Bayes', R`P(A\mid B)=\frac{P(B\mid A)\,P(A)}{P(B)}`],
  ['Probabilidad', 'Esperanza', R`E[X]=\sum_{i}x_i\,p_i`],
  ['Probabilidad', 'Varianza', R`\operatorname{Var}(X)=E[X^{2}]-(E[X])^{2}`],
  ['Probabilidad', 'Distribución normal', R`f(x)=\frac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x-\mu)^{2}}{2\sigma^{2}}}`],
  ['Probabilidad', 'Distribución binomial', R`P(X=k)=\binom{n}{k}p^{k}(1-p)^{n-k}`],
  ['Probabilidad', 'Distribución de Poisson', R`P(X=k)=\frac{\lambda^{k}e^{-\lambda}}{k!}`],
  ['Probabilidad', 'Desviación típica', R`\sigma=\sqrt{\frac{1}{N}\sum_{i=1}^{N}(x_i-\mu)^{2}}`],
  ['Probabilidad', 'Coeficiente de correlación', R`r=\frac{\sum(x_i-\bar{x})(y_i-\bar{y})}{\sqrt{\sum(x_i-\bar{x})^{2}\sum(y_i-\bar{y})^{2}}}`],
  ['Probabilidad', 'Desigualdad de Chebyshev', R`P(|X-\mu|\ge k\sigma)\le\frac{1}{k^{2}}`],
  ['Probabilidad', 'Entropía de Shannon', R`H(X)=-\sum_{i}p_i\log_{2}p_i`],

  /* ---------- Física ---------- */
  ['Física', 'Segunda ley de Newton', R`\vec{F}=m\vec{a}`],
  ['Física', 'Energía cinética', R`E_c=\tfrac{1}{2}mv^{2}`],
  ['Física', 'Movimiento uniformemente acelerado', R`x=x_0+v_0t+\tfrac{1}{2}at^{2}`],
  ['Física', 'Gravitación universal', R`F=G\,\frac{m_1m_2}{r^{2}}`],
  ['Física', 'Ley de Coulomb', R`F=\frac{1}{4\pi\varepsilon_0}\,\frac{q_1q_2}{r^{2}}`],
  ['Física', 'Ecuaciones de Maxwell', R`\begin{aligned}
\nabla\cdot\mathbf{E} &= \frac{\rho}{\varepsilon_0} & \nabla\times\mathbf{E} &= -\frac{\partial\mathbf{B}}{\partial t} \\
\nabla\cdot\mathbf{B} &= 0 & \nabla\times\mathbf{B} &= \mu_0\mathbf{J}+\mu_0\varepsilon_0\frac{\partial\mathbf{E}}{\partial t}
\end{aligned}`],
  ['Física', 'Fuerza de Lorentz', R`\vec{F}=q\left(\vec{E}+\vec{v}\times\vec{B}\right)`],
  ['Física', 'Ley de Faraday', R`\varepsilon=-\frac{d\Phi_B}{dt}`],
  ['Física', 'Gas ideal', R`PV=nRT`],
  ['Física', 'Primer principio de la termodinámica', R`\Delta U=Q-W`],
  ['Física', 'Rendimiento de Carnot', R`\eta=1-\frac{T_c}{T_h}`],
  ['Física', 'Entropía de Boltzmann', R`S=k_B\ln\Omega`],
  ['Física', 'Equivalencia masa-energía', R`E=mc^{2}`],
  ['Física', 'Energía relativista', R`E^{2}=(pc)^{2}+(mc^{2})^{2}`],
  ['Física', 'Dilatación del tiempo', R`\Delta t'=\frac{\Delta t}{\sqrt{1-v^{2}/c^{2}}}`],
  ['Física', 'Ecuación de Schrödinger', R`i\hbar\frac{\partial}{\partial t}\Psi(\mathbf{r},t)=\hat{H}\,\Psi(\mathbf{r},t)`],
  ['Física', 'Relación de Planck', R`E=h\nu`],
  ['Física', 'Longitud de onda de De Broglie', R`\lambda=\frac{h}{p}`],
  ['Física', 'Principio de incertidumbre', R`\Delta x\,\Delta p\ge\frac{\hbar}{2}`],
  ['Física', 'Ecuaciones de campo de Einstein', R`G_{\mu\nu}+\Lambda g_{\mu\nu}=\frac{8\pi G}{c^{4}}\,T_{\mu\nu}`],
  ['Física', 'Ecuación de ondas', R`\frac{\partial^{2}u}{\partial t^{2}}=c^{2}\nabla^{2}u`],
  ['Física', 'Ecuación del calor', R`\frac{\partial u}{\partial t}=\alpha\nabla^{2}u`],
  ['Física', 'Periodo del péndulo', R`T=2\pi\sqrt{\frac{L}{g}}`],
  ['Física', 'Ley de Snell', R`n_1\sin\theta_1=n_2\sin\theta_2`],
  ['Física', 'Ecuación de Bernoulli', R`P+\tfrac{1}{2}\rho v^{2}+\rho g h=\text{constante}`],

  /* ---------- Electrónica y señales ---------- */
  ['Electrónica y señales', 'Ley de Ohm', R`V=IR`],
  ['Electrónica y señales', 'Potencia eléctrica', R`P=VI=I^{2}R=\frac{V^{2}}{R}`],
  ['Electrónica y señales', 'Divisor de tensión', R`V_{out}=V_{in}\,\frac{R_2}{R_1+R_2}`],
  ['Electrónica y señales', 'Resistencias en paralelo', R`\frac{1}{R_{eq}}=\frac{1}{R_1}+\frac{1}{R_2}+\cdots+\frac{1}{R_n}`],
  ['Electrónica y señales', 'Leyes de Kirchhoff', R`\sum_{k}I_k=0,\qquad \sum_{k}V_k=0`],
  ['Electrónica y señales', 'Impedancias de C y L', R`Z_C=\frac{1}{\mathrm{j}\omega C},\qquad Z_L=\mathrm{j}\omega L`],
  ['Electrónica y señales', 'Carga de un condensador', R`V_C(t)=V_0\left(1-e^{-t/RC}\right)`],
  ['Electrónica y señales', 'Frecuencia de resonancia', R`f_0=\frac{1}{2\pi\sqrt{LC}}`],
  ['Electrónica y señales', 'Ganancia en decibelios', R`G_{dB}=20\log_{10}\left|\frac{V_{out}}{V_{in}}\right|`],
  ['Electrónica y señales', 'Función de transferencia RC', R`H(s)=\frac{1}{1+sRC}`],
  ['Electrónica y señales', 'Amplificador inversor', R`V_{out}=-\frac{R_f}{R_{in}}\,V_{in}`],
  ['Electrónica y señales', 'Ecuación del diodo (Shockley)', R`I=I_S\left(e^{V/(nV_T)}-1\right)`],
  ['Electrónica y señales', 'Transformada de Fourier', R`X(\omega)=\int_{-\infty}^{\infty}x(t)\,e^{-\mathrm{j}\omega t}\,dt`],
  ['Electrónica y señales', 'Transformada inversa de Fourier', R`x(t)=\frac{1}{2\pi}\int_{-\infty}^{\infty}X(\omega)\,e^{\mathrm{j}\omega t}\,d\omega`],
  ['Electrónica y señales', 'Transformada de Laplace', R`F(s)=\mathcal{L}\{f(t)\}=\int_{0}^{\infty}f(t)\,e^{-st}\,dt`],
  ['Electrónica y señales', 'Transformada Z', R`X(z)=\sum_{n=-\infty}^{\infty}x[n]\,z^{-n}`],
  ['Electrónica y señales', 'Convolución continua', R`(x*h)(t)=\int_{-\infty}^{\infty}x(\tau)\,h(t-\tau)\,d\tau`],
  ['Electrónica y señales', 'Convolución discreta', R`y[n]=\sum_{k=-\infty}^{\infty}x[k]\,h[n-k]`],
  ['Electrónica y señales', 'Teorema de Parseval', R`\int_{-\infty}^{\infty}|x(t)|^{2}dt=\frac{1}{2\pi}\int_{-\infty}^{\infty}|X(\omega)|^{2}d\omega`],
  ['Electrónica y señales', 'Teorema de Nyquist', R`f_s\ge 2f_{max}`],
  ['Electrónica y señales', 'Capacidad de Shannon', R`C=B\log_{2}\!\left(1+\frac{S}{N}\right)`],
  ['Electrónica y señales', 'Modulación AM', R`s(t)=A_c\left[1+m\cos(2\pi f_mt)\right]\cos(2\pi f_ct)`],
  ['Electrónica y señales', 'Función sinc', R`\mathrm{sinc}(x)=\frac{\sin(\pi x)}{\pi x}`],
  ['Electrónica y señales', 'Delta de Dirac', R`\int_{-\infty}^{\infty}\delta(t)\,dt=1`],
  ['Electrónica y señales', 'Ganancia del transistor', R`I_C=\beta\,I_B`],

  /* ---------- Química ---------- */
  ['Química', 'Formación del agua', R`\ce{2H2 + O2 -> 2H2O}`],
  ['Química', 'Combustión del metano', R`\ce{CH4 + 2O2 -> CO2 + 2H2O}`],
  ['Química', 'Proceso Haber-Bosch', R`\ce{N2 + 3H2 <=> 2NH3}`],
  ['Química', 'Neutralización', R`\ce{H2SO4 + 2NaOH -> Na2SO4 + 2H2O}`],
  ['Química', 'Descomposición térmica', R`\ce{CaCO3 ->[\Delta] CaO + CO2}`],
  ['Química', 'Definición de pH', R`\mathrm{pH}=-\log_{10}[\ce{H+}]`],
  ['Química', 'Ecuación de Henderson-Hasselbalch', R`\mathrm{pH}=\mathrm{p}K_a+\log\frac{[\ce{A-}]}{[\ce{HA}]}`],
  ['Química', 'Ecuación de Arrhenius', R`k=A\,e^{-E_a/RT}`],
  ['Química', 'Constante de equilibrio', R`K_c=\frac{[C]^{c}\,[D]^{d}}{[A]^{a}\,[B]^{b}}`],
  ['Química', 'Ecuación de Nernst', R`E=E^{\circ}-\frac{RT}{nF}\ln Q`],

  /* ---------- Lógica y matemática discreta ---------- */
  ['Lógica y discreta', 'Leyes de De Morgan (lógica)', R`\neg(p\land q)\equiv\neg p\lor\neg q`],
  ['Lógica y discreta', 'Leyes de De Morgan (conjuntos)', R`\overline{A\cup B}=\overline{A}\cap\overline{B}`],
  ['Lógica y discreta', 'Principio de inducción', R`\big[P(1)\land\forall k\,(P(k)\Rightarrow P(k+1))\big]\Rightarrow\forall n\,P(n)`],
  ['Lógica y discreta', 'Sucesión de Fibonacci', R`F_n=F_{n-1}+F_{n-2},\qquad F_0=0,\;F_1=1`],
  ['Lógica y discreta', 'Suma de Gauss', R`\sum_{k=1}^{n}k=\frac{n(n+1)}{2}`],
  ['Lógica y discreta', 'Suma de cuadrados', R`\sum_{k=1}^{n}k^{2}=\frac{n(n+1)(2n+1)}{6}`],
  ['Lógica y discreta', 'Pequeño teorema de Fermat', R`a^{p-1}\equiv 1\pmod{p}`],
  ['Lógica y discreta', 'Función zeta de Riemann', R`\zeta(s)=\sum_{n=1}^{\infty}\frac{1}{n^{s}}=\prod_{p\ \text{primo}}\frac{1}{1-p^{-s}}`],
  ['Lógica y discreta', 'Aproximación de Stirling', R`n!\approx\sqrt{2\pi n}\left(\frac{n}{e}\right)^{n}`],
  ['Lógica y discreta', 'Identidad de Bézout', R`\gcd(a,b)=ax+by`],
];

const COLORS = [['Rojo', '#d32f2f'], ['Naranja', '#ef6c00'], ['Amarillo', '#f9a825'], ['Verde', '#2e7d32'], ['Turquesa', '#00838f'], ['Azul', '#1565c0'], ['Morado', '#6a1b9a'], ['Rosa', '#c2185b'], ['Gris', '#616161']];
const SIZES = [['Diminuto', R`\tiny`], ['Muy pequeño', R`\scriptsize`], ['Pequeño', R`\small`], ['Normal', R`\normalsize`], ['Grande', R`\large`], ['Más grande', R`\Large`], ['Enorme', R`\huge`], ['Gigante', R`\Huge`]];

window.LEE_DATA = { PALETTE, EQUATIONS, COLORS, SIZES };
})();
