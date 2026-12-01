window.toggleDrawer = () => {const d=document.querySelector('#drawerProfile');d.open?d.close():d.showModal();};
document.querySelector('#theme-dot2').onclick=()=>document.body.dataset.theme=document.body.dataset.theme==='light'?'dark':'light';
document.querySelector('#hd2Title').onclick=()=>{const section=document.querySelector('#sonoroSection');section.open=true;section.scrollIntoView();};
