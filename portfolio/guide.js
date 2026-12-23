(() => {
  const base = document.currentScript.src;
  const hero = document.querySelector('.hero');
  const sections = [...document.querySelectorAll('main > section:not(.hero), footer#contact')];
  const page = location.pathname.split('/').pop().split('.')[0];
  const stories = {
    'uyen-coffee':['Mình kể chuyện từ hạt cà phê đến ly Cold Brew qua 5 poster và 5 video.','From coffee beans to cold brew in five posters and five videos.'],
    'strydom-rings':['Đây là shop của mình. Thử đoán những chiếc nhẫn này từng là gì nhé!','This is my shop. Can you guess what these rings used to be?'],
    dapixel:['Ở Dapixel, mình vừa nghĩ cách mở đầu vừa dựng từng reel.','At Dapixel, I developed the hook and edited each reel.'],
    big_project:['Ở New Phoenix, mình kể chuyện đêm diễn qua nội dung, poster và đồ họa chuyển động.','My New Phoenix work brings live shows to life with copy, posters and motion graphics.'],
    Tarchitect:['Mình cùng đội 3D chọn những chi tiết giúp người xem hình dung công trình.','I worked with the 3D team to pick details that help viewers picture each space.'],
    koto:['Ở Koto, mình thiết kế cho cả màn hình LED sân khấu và video sự kiện.','For Koto I worked across stage LED visuals and event videos.'],
    cici:['Đây là cách mình đưa dịch vụ làm đẹp lên mạng xã hội bằng hình ảnh và video ngắn.','Here’s how I presented beauty services through social graphics and short videos.'],
    hclub:['Ở H2, mình dùng poster và video để truyền tải không khí đêm diễn.','At H2 I captured the energy of each show in posters and videos.'],
    vivi:['Mình giới thiệu dịch vụ của ViVi và Cloudy qua ấn phẩm in và video.','I introduced ViVi and Cloudy’s services in print and video.']
  };
  const tips = {
    all:['Chọn một vai trò để xem những dự án mình làm ở vị trí đó.','Choose a role to see my work in that area.'],
    'video-editor':['Mình chia video theo chủ đề. Chọn một nhóm để xem nhé!','Pick a category to explore my video edits.'],
    'graphic-designer':['Mở từng thiết kế để xem rõ bố cục và chi tiết.','Open a design to explore the layout and details.'],
    'content-creator':['Mở từng dự án để xem mình phát triển ý tưởng thành nội dung ra sao.','Open a project to see how I turned ideas into content.'],
    about:['Đây là hành trình của mình qua ba vai trò trong marketing.','Here’s my experience across three marketing roles.'],
    myProcess:['Mỗi bước đều có tư liệu thật, từ lịch nội dung đến báo cáo.','Each step includes work samples, from calendars to reports.'],
    contact:['Có dự án muốn cùng làm? Bạn có thể liên hệ mình ở đây.','Have a project in mind? Get in touch here.'],
    'dp-story':['Để ý chiếc công tắc ở đầu reel Giáng sinh nhé!','Watch the switch at the start of the Christmas reel!'],
    'ring-story':['Mọi chuyện bắt đầu từ hoa văn trên cán thìa.','It all started with a pattern on a spoon handle.'],
    pieces:['Mở ảnh để so sánh họa tiết trên cán thìa và mặt nhẫn.','Zoom in to compare the spoon handles and rings.'],
    'ring-films':['Rê chuột hoặc chạm vào ảnh để xem clip.','Hover or tap a cover to watch.'],
    art:['Chọn một ảnh để xem chi tiết và chuyển qua các mẫu khác.','Open an image to see details and browse the gallery.'],
    videos:['Chọn một video để xem ngay trên trang.','Choose a video to watch it here.']
  };
  const guide = document.createElement('aside');
  guide.id = 'mini-guide';
  guide.hidden = true;
  guide.innerHTML = '<img alt="" width="240" height="310"><div><span></span><button type="button">×</button></div>';
  document.body.append(guide);
  const [picture, words, close] = ['img','span','button'].map(q => guide.querySelector(q));
  let last, timer, pending, frame;
  function hide() {
    clearTimeout(timer);
    clearTimeout(pending);
    guide.hidden = true;
  }
  close.onclick = hide;
  function update() {
    frame = 0;
    const height = innerHeight;
    if (document.hidden || document.querySelector('dialog[open],#main-nav.open,#dh-cut') ||
        (hero && hero.getBoundingClientRect().bottom > 0)) {
      hide();
      last = null;
      return;
    }
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const index = atEnd ? sections.length - 1 : sections.findIndex(section => {
      const rect = section.getBoundingClientRect();
      return rect.top < height - Math.ceil(height * .39) && rect.bottom > Math.ceil(height * .39);
    });
    if (index < 0) { hide(); last = null; return; }
    const section = sections[index];
    const filter = document.querySelector('[data-filter][aria-pressed=true]')?.dataset.filter;
    const key = section.id === 'projects' ? filter :
      section.matches('.lead,.ring-lead') ? page :
      section.matches('.collection,#posters') ? 'art' :
      section.id || section.classList[0];
    const message = stories[key] || tips[key];
    const en = document.documentElement.lang === 'en';
    const state = key + en;
    if (last === state) return;
    hide();
    last = state;
    if (!message) return;
    pending = setTimeout(() => {
      const left = index % 2 === 1;
      if (page === 'dapixel') (section.matches('.dp-lead') ? section : document.body).append(guide);
      guide.classList.toggle('from-left',left);
      picture.src = new URL('guide-' + (index === 0 ? 0 : left ? 2 : 1) + '.webp', base);
      words.textContent = message[+en];
      close.setAttribute('aria-label',en ? 'Close tip' : 'Đóng gợi ý');
      guide.hidden = false;
      timer = setTimeout(hide, 5600);
    }, 240);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  let observer;
  function watch() {
    observer?.disconnect();
    const margin = Math.ceil(innerHeight * .39);
    observer = new IntersectionObserver(schedule,{rootMargin:'-' + margin + 'px 0px'});
    sections.forEach(s => observer.observe(s));
    schedule();
  }
  const edges = new IntersectionObserver(schedule,{threshold:[0,1]});
  if (hero) edges.observe(hero);
  edges.observe(sections[sections.length-1]);
  const changes = new MutationObserver(schedule);
  document.querySelectorAll('dialog,#main-nav,html,[data-filter]').forEach(node =>
    changes.observe(node,{attributes:true,attributeFilter:['class','open','lang','aria-pressed']}));
  window.addEventListener('resize',watch);
  window.addEventListener('scrollend',schedule);
  window.addEventListener('pageshow',schedule);
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('keydown',e=>{if(e.key==='Escape') hide();});
  watch();
})();
