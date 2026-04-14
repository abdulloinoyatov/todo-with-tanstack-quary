export  interface IData {
    id:number,
    name:string,
    description:string,
    isCompleted:boolean,
    images:IImages[]
}
export  interface IImages {
    id:number,
    imageName:string
}