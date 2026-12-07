import type { ReactNode } from "react";
import { AffineFigure } from "./AffineFigure";
import { ChordGapFigure } from "./convex/ChordGapFigure";
import { LocalGlobalFigure } from "./convex/LocalGlobalFigure";
import { OptimalSetFigure } from "./convex/OptimalSetFigure";
import { EpigraphFigure } from "./convex/EpigraphFigure";
import { SublevelFigure } from "./convex/SublevelFigure";
import { TangentFigure } from "./convex/TangentFigure";
import { LowerBoundFigure } from "./convex/LowerBoundFigure";
import { CurvatureFigure } from "./convex/CurvatureFigure";
import { DomainMattersFigure } from "./convex/DomainMattersFigure";
import { LeastSquaresRankFigure } from "./convex/LeastSquaresRankFigure";
import { JensenFigure } from "./convex/JensenFigure";
import { GradientLevelCurves } from "./optimization/GradientLevelCurves";
import { CombinationExplorer } from "./optimization/CombinationExplorer";
import { LineSearchConditions } from "./optimization/LineSearchConditions";
import { ConditionNumberZigzag } from "./optimization/ConditionNumberZigzag";
import { TrustRegionDecision } from "./optimization/TrustRegionDecision";
import { NewtonGNLM } from "./optimization/NewtonGNLM";
import { BusStop } from "./optimization/BusStop";
import { PenaltyGeometry } from "./optimization/PenaltyGeometry";
import { FarkasAlternatives } from "./optimization/FarkasAlternatives";
import { StationaryClassifier } from "./optimization/StationaryClassifier";
import { NewtonVsBisection } from "./optimization/NewtonVsBisection";
import { SR1BFGSCompare } from "./optimization/SR1BFGSCompare";
import { BasisFigure } from "./BasisFigure";
import { CauchyFigure } from "./CauchyFigure";
import { EigenFigure } from "./EigenFigure";
import { GramSchmidt } from "./GramSchmidt";
import { LpBall } from "./LpBall";
import { MetricFigure } from "./MetricFigure";
import { ProjectionFigure } from "./ProjectionFigure";
import { SpanFigure } from "./SpanFigure";
import { SubspacesFigure } from "./SubspacesFigure";
import { SupInfFigure } from "./SupInfFigure";
import { TransformFigure } from "./TransformFigure";

/** Every figure a note can name with [[Name]], with the title shown above it. */
export const FIGURES: Record<string, { title: string; node: ReactNode }> = {
  SupInf: { title: "Bounds that are approached", node: <SupInfFigure /> },
  Affine: { title: "Subspace and affine space", node: <AffineFigure /> },
  Span: { title: "Span and dependence", node: <SpanFigure /> },
  Basis: { title: "A basis and its coordinates", node: <BasisFigure /> },
  Metric: { title: "Metrics and norms", node: <MetricFigure /> },
  LpBall: { title: "Unit balls of the Lp norms", node: <LpBall /> },
  Cauchy: { title: "Angle and Cauchy–Schwarz", node: <CauchyFigure /> },
  Projection: { title: "Projection onto a line", node: <ProjectionFigure /> },
  GramSchmidt: { title: "Gram–Schmidt, step by step", node: <GramSchmidt /> },
  Subspaces: { title: "The four subspaces", node: <SubspacesFigure /> },
  Transform: { title: "A matrix moves the plane", node: <TransformFigure /> },
  Eigen: { title: "Powers along the eigenlines", node: <EigenFigure /> },
  // 6 Convex Functions
  ChordGap: { title: "Graph height and chord height", node: <ChordGapFigure /> },
  LocalGlobal: { title: "Local minimum, global minimum", node: <LocalGlobalFigure /> },
  OptimalSet: { title: "The shape of the optimal set", node: <OptimalSetFigure /> },
  Epigraph: { title: "Epigraph and hypograph", node: <EpigraphFigure /> },
  Sublevel: { title: "Sublevel sets under a rising threshold", node: <SublevelFigure /> },
  Tangent: { title: "Secant, tangent and the gradient inequality", node: <TangentFigure /> },
  LowerBound: { title: "Tangent lower bounds and feasible directions", node: <LowerBoundFigure /> },
  Curvature: { title: "Directional curvature of a quadratic", node: <CurvatureFigure /> },
  DomainMatters: { title: "The same formula on two domains", node: <DomainMattersFigure /> },
  LeastSquaresRank: { title: "Least squares, rank and the null direction", node: <LeastSquaresRankFigure /> },
  Jensen: { title: "Finite Jensen and weighted variance", node: <JensenFigure /> },
  // 1 Optimization Problems
  BusStop: { title: "Sum of distances and sum of squares along a highway", node: <BusStop /> },
  // 2 Least Squares
  PenaltyGeometry: { title: "Level curves meeting the 1-norm diamond and the 2-norm disc", node: <PenaltyGeometry /> },
  // 3 Level Curves and Descent
  GradientLevelCurves: { title: "Gradient, level set and a direction", node: <GradientLevelCurves /> },
  // 4 Convex Sets
  CombinationExplorer: { title: "Convex, affine and conic combinations", node: <CombinationExplorer /> },
  // 5 Separation
  FarkasAlternatives: { title: "Farkas alternatives in the plane", node: <FarkasAlternatives /> },
  // 7 Optimality Conditions
  StationaryClassifier: { title: "Classifying a stationary point by its Hessian", node: <StationaryClassifier /> },
  // 8 Newton's Method
  NewtonVsBisection: { title: "Bisection against Newton's method", node: <NewtonVsBisection /> },
  // 9 Line Search
  LineSearchConditions: { title: "Armijo, Goldstein and Wolfe on one line", node: <LineSearchConditions /> },
  // 10 Steepest Descent
  ConditionNumberZigzag: { title: "Exact steepest descent and the condition number", node: <ConditionNumberZigzag /> },
  // 11 Modified Newton and Trust Regions
  TrustRegionDecision: { title: "The ratio test and the trust-region radius", node: <TrustRegionDecision /> },
  // 12 Gauss–Newton and Levenberg–Marquardt
  NewtonGNLM: { title: "Newton, Gauss–Newton and Levenberg–Marquardt steps", node: <NewtonGNLM /> },
  // 13 Quasi-Newton Methods
  SR1BFGSCompare: { title: "SR1, BFGS and DFP from one pair (δ, γ)", node: <SR1BFGSCompare /> },
};
