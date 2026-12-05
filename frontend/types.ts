export type Asset={id:string;title:string;hymnNumber?:number|null;category?:string;relativePath?:string;type?:'image'|'video'|'audio'|'text';available?:boolean;url?:string;body?:string;photo?:string;club?:string;className?:string};
export type Step={title:string;minutes:number;asset:string;note:string};
export type StudioState={folder:string;hymnalFolder:string;program:Step[];name:string;inside:boolean;custom:Asset[];candidates:Asset[]};
export type Display={id:number;label:string;width:number;height:number;primary:boolean};
export type Template={id:string;title:string;pages:string};
export type Scene={type:string;title:string;url?:string;body?:string;photo?:string;club?:string};
export interface Bridge {state():Promise<{state:StudioState;library:Asset[];hymns:Asset[];templates:Template[];displays:Display[]}>;folder():Promise<{folder:string;library:Asset[]}|null>;rescan():Promise<Asset[]>;hymnalFolder():Promise<{folder:string;hymns:Asset[]}|null>;hymnalRescan():Promise<Asset[]>;save(p:Partial<StudioState>):Promise<boolean>;template(id:string,inside:boolean,invest:boolean):Promise<Step[]>;displays():Promise<Display[]>;openOutput(id:string):Promise<boolean>;closeOutput():Promise<boolean>;project(s:Scene):Promise<boolean>;black(b:boolean):Promise<boolean>;transport(cmd:string):Promise<boolean>;photo():Promise<string|null>;onClosed(f:()=>void):void;onDisplays(f:()=>void):void}
declare global {interface Window {ja:Bridge}}
