export type IconName =
  'home' | 'book' | 'rocket' | 'compass' | 'layers' | 'apps' | 'puzzle' | 'button' | 'form' |
  'table' | 'chart' | 'settings' | 'user' | 'users' | 'bell' | 'search' | 'star' | 'heart' |
  'file' | 'folder' | 'code' | 'terminal' | 'palette' | 'image' | 'mail' | 'calendar' | 'lock' |
  'shield' | 'help' | 'info' | 'check' | 'link' | 'download' | 'cart' | 'tag' | 'flag' |
  'globe' | 'message' | 'play' | 'box' | 'bookmark' | 'sparkle' | 'bolt' | 'clock' | 'pin' |
  'database' | 'cloud' | 'shapes' | 'text' | 'list' | 'eye' | 'copy' | 'shuffle' | 'dice';
export type IconMode = 'none' | 'outline' | 'duotone' | 'color';
export interface MenuItem { id: string; label: string; icon?: IconName; children?: MenuItem[]; badge?: string; isNew?: boolean; }
export interface MenuSection { id: string; title: string; items: MenuItem[]; }
export interface MenuColors { text: string; canvas: string; line: string; accent: string; active: string; outside: string; inside: string; texture: string; }
export type LineStyle = 'diagonal' | 'square' | 'curve' | 'round' | 'open' | 'closed' | 'chamfer' | 'arc' | 'softdiagonal' | 'dash' | 'dot' | 'focus';
export type Texture = 'none' | 'dots' | 'micro' | 'rings' | 'grid' | 'finegrid' | 'diagonal' | 'reverse' | 'cross' | 'horizontal' | 'vertical' | 'waves' | 'diamonds' | 'checker' | 'linen' | 'grain';
export interface Appearance {
  style?: LineStyle; connection?: 'none' | 'stem' | 'elbow' | 'node' | 'underline';
  ending?: 'plain' | 'return' | 'dot' | 'fade'; background?: 'none' | 'wash' | 'bands' | 'gradient' | 'shadow' | 'context';
  side?: 'outside' | 'inside' | 'both'; texture?: Texture; surfaceEnds?: 'follow' | 'square' | 'round' | 'chamfer';
  backgroundStrength?: number; textureScale?: number; weight?: number; contrast?: number; indent?: number; sectionGap?: number;
  width?: number; fontSize?: number; font?: 'sans' | 'system' | 'serif'; density?: 'compact' | 'comfortable' | 'spacious';
  highlight?: boolean; motion?: 'none' | 'smooth' | 'draw' | 'flow' | 'pulse'; duration?: number; animateMenu?: boolean; icons?: IconMode; zoom?: number;
  colors?: Partial<MenuColors>;
}
export interface EventMap {
  select: { id: string | null; item: MenuItem | null };
  toggle: { id: string; expanded: boolean; selectedId: string | null };
  hover: { id: string | null };
  layout: { width: number; height: number; zoom: number };
}
export interface MenuOptions {
  sections: MenuSection[]; appearance?: Appearance; selectedId?: string | null; expandedIds?: string[]; ariaLabel?: string;
  onSelect?: (event: EventMap['select']) => void; onToggle?: (event: EventMap['toggle']) => void;
  onHover?: (event: EventMap['hover']) => void; onLayout?: (event: EventMap['layout']) => void;
}
export interface MenuConfig { format: 'contour-menu-sdk'; version: string; sections: MenuSection[]; appearance: Appearance; selectedId: string | null; expandedIds: string[]; }
export interface ChangeOptions { emit?: boolean; animate?: boolean; }
export class ContourMenu {
  constructor(target: string | HTMLElement, options: MenuOptions);
  readonly element: HTMLElement;
  static readonly version: string;
  static readonly defaults: Appearance;
  static readonly styles: Array<{id: LineStyle; name: string; short: string; geometry: string}>;
  static readonly textures: Array<[Texture, string]>;
  static readonly backgrounds: Array<[string, string]>;
  static readonly icons: IconName[];
  static readonly iconModes: IconMode[];
  static validateSections(sections: MenuSection[]): MenuSection[];
  static validateAppearance(appearance: Appearance): Appearance;
  update(patch: Partial<Pick<MenuOptions, 'sections' | 'appearance' | 'selectedId' | 'expandedIds'>>): this;
  setAppearance(appearance: Appearance): this;
  setSections(sections: MenuSection[]): this;
  select(id: string | null, options?: ChangeOptions): this;
  setExpanded(id: string, expanded: boolean, options?: ChangeOptions): this;
  toggle(id: string, options?: ChangeOptions): this;
  expandAll(options?: ChangeOptions): this;
  collapseAll(options?: ChangeOptions): this;
  setFilter(text: string): this;
  refresh(): this;
  replay(): this;
  finishAnimations(): this;
  on<K extends keyof EventMap>(event: K, listener: (detail: EventMap[K]) => void): () => void;
  getConfig(): MenuConfig;
  destroy(): void;
}
export default ContourMenu;
