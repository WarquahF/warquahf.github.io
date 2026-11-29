/* Lenis smooth scroll + GSAP ScrollTrigger reveals. Skipped under reduced motion. */
(function(){
 if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(!window.Lenis||!window.gsap||!window.ScrollTrigger){document.documentElement.classList.add('motion-fail');return;}
 gsap.registerPlugin(ScrollTrigger);
 var lenis=new Lenis({duration:1.1,smoothWheel:true});
 window.__lenis=lenis;
 lenis.on('scroll',ScrollTrigger.update);
 gsap.ticker.add(function(t){lenis.raf(t*1000)});
 gsap.ticker.lagSmoothing(0);
 var items=[].slice.call(document.querySelectorAll('.reveal'));
 var counts=new Map();
 items.forEach(function(el){
  var p=el.parentElement,n=counts.get(p)||0;
  counts.set(p,n+1);
  ScrollTrigger.create({
   trigger:el,start:'top 90%',once:true,
   onEnter:function(){
    el.classList.add('in');
    gsap.fromTo(el,{opacity:0,y:28},{opacity:1,y:0,duration:.9,delay:n*.08,ease:'power3.out',clearProps:'opacity,transform'});
   }
  });
 });
 /* anchor links glide through Lenis */
 document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href^="#"]');
  if(!a||a.getAttribute('href').length<2)return;
  var t=document.querySelector(a.getAttribute('href'));
  if(!t)return;
  e.preventDefault();lenis.scrollTo(t,{offset:-12});
 });
})();
