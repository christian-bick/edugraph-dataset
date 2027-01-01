export type GeometricScenePoint = readonly [x: number, y: number];
export type GeometricSceneSegment = readonly [GeometricScenePoint, GeometricScenePoint];
export type GeometricSceneSite = 'school' | 'station' | 'library';
export type FacadeFeature = 'point' | 'line' | 'line-segment' | 'angle' | 'plane';
export type SceneSolidFeature = 'prism' | 'cylinder';
export type SceneRelation = 'parallel' | 'perpendicular' | 'intersection';

export type GeometricSceneFeaturesProblem = Readonly<{kind: 'geometric-scene-features'; site: GeometricSceneSite}> & (
    | Readonly<{scene: 'facade'; feature: FacadeFeature; width: number; height: number; roofRise: number; railLength: number}>
    | Readonly<{scene: 'objects'; feature: SceneSolidFeature; locker: readonly [width: number, depth: number, height: number];
        bollard: readonly [radius: number, height: number]}>
    | Readonly<{scene: 'street'; relation: SceneRelation; first: GeometricSceneSegment; second: GeometricSceneSegment;
        crossing: GeometricScenePoint | null}>
);
