// Lazy, browser-only CLIP. No photo upload.
const poses=['盯人','躺平','干饭','张嘴','背影'] as const
const labels=['a pet staring at the camera','a pet lying down asleep','a pet eating from a food bowl','a pet with its mouth wide open','a pet facing away from the camera']
const moods=['嫌弃','困倦','兴奋','委屈'] as const
const faces=['an annoyed pet giving side eye','a sleepy relaxed pet','a happy excited pet','a sad pleading pet']
let loader:Promise<any>|undefined
async function init(){
 const cdn='https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js'
 const {pipeline,env}=await import(/* @vite-ignore */ cdn)
 env.allowLocalModels=false
 env.backends.onnx.wasm.numThreads=1
 return pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32')
}
export async function analyze(url:string){
 try{
 const model=await(loader??=init())
 const [pose]=await model(url,labels)
 const [face]=await model(url,faces)
 return {pose:poses[labels.indexOf(pose.label)],mood:moods[faces.indexOf(face.label)]}
 }catch(e){loader=undefined;throw e}
}
