import { Component, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({selector:'app-root',standalone:true,imports:[CommonModule],templateUrl:'./app.component.html',styleUrl:'./app.component.css'})
export class AppComponent implements OnInit,OnDestroy {
 constructor(private cdr: ChangeDetectorRef) {}
 now=new Date(); daysTogether=0; countdown={days:0,hours:0,minutes:0,seconds:0};
 letterOpen=false; surpriseOpen=false; hugSent=false; activeWish=0; activePhoto=0;
 musicPlaying=false;
 photos:string[]=[];
 private timer?:ReturnType<typeof setInterval>; private slideshowTimer?:ReturnType<typeof setInterval>;
 private removeMusicGestureListener?:()=>void;
 readonly startDate=new Date(2026,8,6); readonly newYear=new Date(2027,0,1);
 readonly wishes=[
 {icon:'🌷',title:'More little adventures',body:'More spontaneous rides, food trips, movie dates, and stories that become our favorite memories.'},
 {icon:'☁️',title:'More gentle days',body:'Even on the hard days, I hope we keep choosing patience, understanding, and each other.'},
 {icon:'💜',title:'More us',body:'More laughs, kulit moments, lambing, hugs, and ordinary days made special because we are together.'}];
 readonly promises=['I will keep learning how to love you better.','I will listen, even when the conversation is difficult.','I will make time for us, not just when it is convenient.','I will celebrate your wins and support you through the tough days.','I will never stop making you feel loved and appreciated.'];
 ngOnInit(){
  this.update();this.timer=setInterval(()=>this.update(),1000);
  this.loadFolderPhotos();
  try{const saved=localStorage.getItem('our-memories');if(saved)this.photos=[...this.photos,...JSON.parse(saved)];}catch{}
  if(this.photos.length)this.startSlideshow();
  setTimeout(()=>this.playMusic(),300);
 }
 ngOnDestroy(){if(this.timer)clearInterval(this.timer);if(this.slideshowTimer)clearInterval(this.slideshowTimer);if(this.removeMusicGestureListener)this.removeMusicGestureListener();}
 private update(){this.now=new Date();const today=new Date(this.now.getFullYear(),this.now.getMonth(),this.now.getDate());this.daysTogether=Math.max(0,Math.floor((today.getTime()-this.startDate.getTime())/86400000));const d=Math.max(0,this.newYear.getTime()-this.now.getTime());this.countdown={days:Math.floor(d/86400000),hours:Math.floor(d%86400000/3600000),minutes:Math.floor(d%3600000/60000),seconds:Math.floor(d%60000/1000)};}
 nextWish(){this.activeWish=(this.activeWish+1)%this.wishes.length;}
 scrollTo(id:string){document.getElementById(id)?.scrollIntoView({behavior:'smooth'});}
 sendHug(){this.hugSent=true;setTimeout(()=>this.hugSent=false,2800);}
 private async loadFolderPhotos(){
  try{
   const response=await fetch('assets/memories/photos.json');
   if(!response.ok)return;
   const files=await response.json();
   if(Array.isArray(files)){const folderPhotos=files.filter((file:string)=>typeof file==='string').map((file:string)=>`assets/memories/${file}`);if(folderPhotos.length){this.photos=[...folderPhotos,...this.photos];this.activePhoto=0;this.startSlideshow();this.preloadNextPhotos();this.cdr.detectChanges();}}
  }catch{}
 }
 private preloadNextPhotos(){
  for(let offset=1;offset<=3;offset++){
   const photo=this.photos[(this.activePhoto+offset)%this.photos.length];
   if(photo){const image=new Image();image.src=photo;}
  }
 }
 playMusic(){
  const audio=document.querySelector<HTMLAudioElement>('audio.love-music');
  if(!audio)return;
  audio.volume=.55;
  audio.play().then(()=>{this.musicPlaying=true;if(this.removeMusicGestureListener)this.removeMusicGestureListener();}).catch(()=>{
   if(this.removeMusicGestureListener)return;
   const start=()=>this.playMusic();
   document.addEventListener('pointerdown',start,{once:true});
   document.addEventListener('keydown',start,{once:true});
   this.removeMusicGestureListener=()=>{document.removeEventListener('pointerdown',start);document.removeEventListener('keydown',start);};
  });
 }
 toggleMusic(){const audio=document.querySelector<HTMLAudioElement>('audio.love-music');if(!audio)return;if(audio.paused)this.playMusic();else{audio.pause();this.musicPlaying=false;}}
 onPhotosSelected(event:Event){
  const input=event.target as HTMLInputElement;if(!input.files)return;
  const files=Array.from(input.files).filter(file=>file.type.startsWith('image/')).slice(0,12-this.photos.length);
  let remaining=files.length;if(!remaining)return;
  files.forEach(file=>{const reader=new FileReader();reader.onload=()=>{if(typeof reader.result==='string'){this.photos.push(reader.result);this.savePhotos();remaining--;if(!remaining){this.activePhoto=Math.max(0,this.photos.length-files.length);this.startSlideshow();}}};reader.readAsDataURL(file);});
 }
 nextPhoto(){if(!this.photos.length)return;this.activePhoto=(this.activePhoto+1)%this.photos.length;this.preloadNextPhotos();}
 previousPhoto(){if(!this.photos.length)return;this.activePhoto=(this.activePhoto-1+this.photos.length)%this.photos.length;this.preloadNextPhotos();}
 removeCurrentPhoto(){if(!this.photos.length)return;this.photos.splice(this.activePhoto,1);this.activePhoto=Math.min(this.activePhoto,Math.max(0,this.photos.length-1));this.savePhotos();if(!this.photos.length&&this.slideshowTimer)clearInterval(this.slideshowTimer);}
 private startSlideshow(){if(this.slideshowTimer)clearInterval(this.slideshowTimer);this.slideshowTimer=setInterval(()=>this.nextPhoto(),4000);}
 private savePhotos(){try{localStorage.setItem('our-memories',JSON.stringify(this.photos.filter(photo=>photo.startsWith('data:'))));}catch{}}
}