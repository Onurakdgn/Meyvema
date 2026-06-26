/* ============================================================
   MEYVEMA — script.js
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {

  Store.init();

  /* ── REVEAL ── */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); revealObs.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));

  /* ── HEADER ── */
  const header = document.getElementById("main-header");
  window.addEventListener("scroll", () => header?.classList.toggle("scrolled", window.scrollY > 20), { passive: true });

  /* ── AKTİF NAV ── */
  const navLinks = document.querySelectorAll(".nav-link");
  document.querySelectorAll("main section[id]").forEach(s =>
    new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          navLinks.forEach(l => l.classList.remove("active-link"));
          document.querySelector(`.nav-link[href="#${e.target.id}"]`)?.classList.add("active-link");
        }
      });
    }, { threshold: 0.35 }).observe(s)
  );

  /* ── HAMBURGER ── */
  const hamburger = document.getElementById("hamburger");
  const mobileNav = document.getElementById("mobile-nav");
  hamburger?.addEventListener("click", () => mobileNav?.classList.toggle("open"));
  mobileNav?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => mobileNav.classList.remove("open")));

  /* ── TOAST ── */
  const toastEl  = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-message");
  let toastTimer;
  function showToast(msg, type = "success") {
    toastMsg.textContent = msg;
    toastEl.className = "toast show toast-" + type;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  /* ── YARDIMCI ── */
  function emojiFor(name) {
    const n = name.toLowerCase();
    if (n.includes("üzüm"))  return "🍇";
    if (n.includes("nar"))   return "🍎";
    if (n.includes("mango")) return "🥭";
    if (n.includes("çilek")) return "🍓";
    return "🧃";
  }
  function imgSise(color)  { return (IMG_DATA[color] || IMG_DATA.uzum).sise;  }
  function imgSahne(color) { return (IMG_DATA[color] || IMG_DATA.uzum).sahne; }

  /* ── ÜRÜN GRİD ── */
  function renderProductGrid() {
    const container = document.getElementById("dynamic-products-grid");
    if (!container) return;
    const products = Store.getActiveProducts();
    container.innerHTML = products.map(p => {
      const cm = Store.COLOR_MAP[p.color] || Store.COLOR_MAP.uzum;
      return `
      <div class="product-card-small ${cm.card} reveal">
        <div class="product-info-left">
          <div class="product-badge ${cm.badge}">${p.color.charAt(0).toUpperCase()+p.color.slice(1)}</div>
          <h3>${p.name.split(" ")[0]}</h3>
          <p class="product-description">${p.desc}</p>
          <p class="product-detail"><i class="fas fa-check-circle"></i> %100 Taze ${p.name.split(" ")[0]} Suyu</p>
          <p class="product-size"><i class="fas fa-wine-bottle"></i> 500ml</p>
          <div class="grid-buttons">
            <span class="product-price ${cm.price}">${p.price} TL</span>
            <button class="grid-cart-button ${cm.btn} add-to-cart" data-product="${p.name}" data-price="${p.price}">
              <i class="fas fa-shopping-cart"></i> Sepete Ekle
            </button>
          </div>
        </div>
        <img src="${imgSahne(p.color)}" alt="${p.name}" class="product-bottle-img">
      </div>`;
    }).join("");
    container.querySelectorAll(".add-to-cart").forEach(btn =>
      btn.addEventListener("click", () => addToCart(btn.dataset.product, btn.dataset.price)));
    container.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));
  }

  /* ── FEATURED SLIDER ── */
  function renderFeaturedSlider() {
    const container     = document.querySelector(".featured-slider-container");
    const dotsContainer = document.querySelector(".slider-dots");
    if (!container) return;
    const products = Store.getActiveProducts();
    container.innerHTML = products.map(p => {
      const cm = Store.COLOR_MAP[p.color] || Store.COLOR_MAP.uzum;
      const titleLines = (p.featTitle || p.name).split("\n");
      const benefitsList = (p.benefits || [p.desc]).map(b =>
        `<li><i class="fas fa-check list-dot ${cm.dot}"></i> ${b}</li>`).join("");
      return `
      <div class="featured-card ${cm.feat} reveal">
        <div class="card-content-left">
          <div class="feat-label ${cm.label}">${cm.featLabel}</div>
          <h2 style="color:${cm.h2color}">${titleLines.join("<br>")}</h2>
          <h3>${p.featSub || ""}</h3>
          <ul>${benefitsList}</ul>
          <div class="feat-card-footer">
            <span class="feat-price">${p.price} TL <em>/500ml</em></span>
            <button class="btn-feat-cart ${cm.btnClass} add-to-cart" data-product="${p.name}" data-price="${p.price}">
              <i class="fas fa-shopping-basket"></i> Sepete Ekle
            </button>
          </div>
        </div>
        <div class="card-image-right">
          <img src="${imgSahne(p.color)}" alt="${p.name}" class="feat-bottle-img">
        </div>
        <div class="card-deco-circle ${cm.deco}"></div>
      </div>`;
    }).join("");
    if (dotsContainer) {
      dotsContainer.innerHTML = products.map((_, i) =>
        `<span class="dot ${i===0?"active":""}" data-index="${i}"></span>`).join("");
    }
    container.querySelectorAll(".add-to-cart").forEach(btn =>
      btn.addEventListener("click", () => addToCart(btn.dataset.product, btn.dataset.price)));
    container.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));
    initSlider();
  }

  /* ── YORUMLAR ── */
  function renderReviews() {
    const grid = document.getElementById("dynamic-reviews");
    if (!grid) return;
    const approved = Store.getApprovedReviews();
    if (!approved.length) {
      grid.innerHTML = "<p style=\"text-align:center;color:var(--text-light);grid-column:1/-1\">Henüz onaylanmış yorum yok.</p>";
      return;
    }
    const stars = n => "<i class=\"fas fa-star\"></i>".repeat(Math.min(n, 5));
    grid.innerHTML = approved.slice(0, 3).map(r => `
      <div class="review-card reveal">
        <div class="review-stars">${stars(r.rating)}</div>
        <p>"${r.text}"</p>
        <div class="reviewer">
          <div class="reviewer-avatar" style="background:${r.color}">${r.init}</div>
          <div><strong>${r.name}</strong><span>${r.date}</span></div>
        </div>
      </div>`).join("");
    grid.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));
  }

  /* ── HERO ŞİŞELERİ (logo img zaten HTML'de) ── */
  function renderHeroBottles() {
    const cards = document.querySelectorAll(".bottle-card");
    const colors = ["uzum","nar","mango"];
    cards.forEach((card, i) => {
      const color = colors[i] || "uzum";
      let img = card.querySelector("img.hero-bottle-img");
      if (!img) {
        img = document.createElement("img");
        img.className = "hero-bottle-img" + (card.classList.contains("featured-bottle") ? " hero-bottle-featured" : "");
        card.insertBefore(img, card.querySelector("span"));
      }
      img.src = imgSise(color);
      img.alt = color.charAt(0).toUpperCase() + color.slice(1) + " Suyu";
    });
  }

  /* ── LOGO ── */
  function renderLogos() {
    document.querySelectorAll("img.logo-img").forEach(el => {
      el.src = IMG_DATA.logo.sise;
    });
  }

  /* ─────────────── SEPET ─────────────── */
  const cart = {};
  let appliedCoupon = null;

  const cartSidebar = document.getElementById("cart-sidebar");
  const cartOverlay = document.getElementById("cart-overlay");
  const cartItemsEl = document.getElementById("cart-items");
  const cartCountEl = document.getElementById("cart-count");
  const cartTotalEl = document.getElementById("cart-total-price");
  const cartSubEl   = document.getElementById("cart-subtotal");
  const promoBar    = document.getElementById("cart-promo-bar");
  const promoMsg    = document.getElementById("cart-promo-msg");
  const discountRow = document.getElementById("discount-row");
  const discountLbl = document.getElementById("discount-label");
  const discountAmt = document.getElementById("discount-amount");
  const freeItemRow = document.getElementById("free-item-row");
  const couponInput = document.getElementById("coupon-input");
  const couponApply = document.getElementById("coupon-apply");
  const couponMsgEl = document.getElementById("coupon-msg");

  function openCart()  { cartSidebar?.classList.add("open");    cartOverlay?.classList.add("open");    document.body.style.overflow = "hidden"; }
  function closeCart() { cartSidebar?.classList.remove("open"); cartOverlay?.classList.remove("open"); document.body.style.overflow = ""; }

  document.getElementById("cart-toggle")?.addEventListener("click", openCart);
  document.getElementById("cart-close")?.addEventListener("click",  closeCart);
  cartOverlay?.addEventListener("click", closeCart);

  const totalQty  = () => Object.values(cart).reduce((s,i) => s+i.qty, 0);
  const subtotal  = () => Object.values(cart).reduce((s,i) => s+i.price*i.qty, 0);
  const freeDisc  = () => Store.getPromo5() ? Math.floor(totalQty()/5)*60 : 0;
  const cpnDisc   = (sub) => {
    if (!appliedCoupon) return 0;
    return appliedCoupon.type==="percent" ? Math.round(sub*appliedCoupon.value/100) : Math.min(appliedCoupon.value, sub);
  };

  function renderCart() {
    const keys = Object.keys(cart);
    cartItemsEl.innerHTML = !keys.length
      ? `<div class="cart-empty"><i class="fas fa-leaf"></i><p>Sepetiniz boş.</p><span>Taze lezzetlerimizi keşfedin!</span></div>`
      : keys.map(name => {
          const item = cart[name];
          return `<div class="cart-item">
            <div class="cart-item-icon">${emojiFor(name)}</div>
            <div class="cart-item-info"><strong>${name}</strong><span>${item.price} TL / adet</span></div>
            <div class="cart-item-controls">
              <button class="qty-btn" data-action="minus" data-name="${name}">−</button>
              <span class="cart-item-qty">${item.qty}</span>
              <button class="qty-btn" data-action="plus" data-name="${name}">+</button>
            </div>
            <span class="cart-item-price">${item.price*item.qty} TL</span>
          </div>`;
        }).join("");

    cartItemsEl.querySelectorAll(".qty-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const n = btn.dataset.name;
        btn.dataset.action==="plus" ? cart[n].qty++ : (--cart[n].qty <= 0 && delete cart[n]);
        updateCartCount(); renderCart();
      });
    });

    const qty=totalQty(), sub=subtotal(), fd=freeDisc(), cd=cpnDisc(sub-fd), total=Math.max(0,sub-fd-cd);
    if (cartSubEl) cartSubEl.textContent = sub+" TL";

    if (promoBar && promoMsg && Store.getPromo5()) {
      const rem = 5-(qty%5);
      promoBar.classList.toggle("hidden", qty===0||rem===5);
      if (qty>0&&rem<5) promoMsg.textContent=`🎁 ${rem} ürün daha ekle, 1 tanesi bedava!`;
    } else promoBar?.classList.add("hidden");

    if (freeItemRow) {
      freeItemRow.classList.toggle("hidden", fd<=0);
      if (fd>0) {
        freeItemRow.querySelector("span:first-child").innerHTML=`<i class="fas fa-gift"></i> ${Math.floor(qty/5)} Bedava`;
        freeItemRow.querySelector("span:last-child").textContent=`-${fd} TL`;
      }
    }
    if (discountRow) {
      discountRow.classList.toggle("hidden", cd<=0);
      if (cd>0) { discountLbl.textContent=appliedCoupon.label; discountAmt.textContent=`-${cd} TL`; }
    }
    if (cartTotalEl) cartTotalEl.textContent = total+" TL";
  }

  function updateCartCount() {
    const count=totalQty();
    if (cartCountEl) {
      cartCountEl.textContent=count;
      cartCountEl.classList.remove("bump"); void cartCountEl.offsetWidth; cartCountEl.classList.add("bump");
      setTimeout(()=>cartCountEl.classList.remove("bump"),300);
    }
  }

  function addToCart(productName, price) {
    cart[productName] ? cart[productName].qty++ : (cart[productName]={price:parseInt(price),qty:1});
    updateCartCount(); renderCart();
    const qty=totalQty();
    if (qty>0&&qty%5===0&&Store.getPromo5()) showToast(`🎁 Tebrikler! ${qty/5} bedava ürün kazandın!`,"gift");
    else showToast(`${emojiFor(productName)} ${productName} sepete eklendi!`);
  }

  /* Kupon */
  function applyCoupon() {
    const code=couponInput?.value.trim().toUpperCase();
    if (!code) { setCouponMsg("Lütfen bir kupon kodu girin.","error"); return; }
    const COUPONS=Store.getActiveCoupons();
    if (COUPONS[code]) {
      appliedCoupon={code,...COUPONS[code]};
      setCouponMsg(`✅ "${code}" uygulandı! ${appliedCoupon.label}`,"success");
      renderCart(); showToast(`🎉 ${appliedCoupon.label} uygulandı!`);
    } else {
      appliedCoupon=null;
      setCouponMsg("❌ Geçersiz veya pasif kupon kodu.","error");
      renderCart();
    }
  }
  function setCouponMsg(msg,type) { if(couponMsgEl){couponMsgEl.textContent=msg;couponMsgEl.className="coupon-msg coupon-"+type;} }
  couponApply?.addEventListener("click", applyCoupon);
  couponInput?.addEventListener("keydown", e=>e.key==="Enter"&&applyCoupon());

  /* Sipariş tamamla */
  document.querySelector(".btn-checkout")?.addEventListener("click", () => {
    const keys=Object.keys(cart);
    if (!keys.length) { showToast("Sepetiniz boş!","error"); return; }
    const qty=totalQty(),sub=subtotal(),fd=freeDisc(),cd=cpnDisc(sub-fd),total=Math.max(0,sub-fd-cd);
    const itemsStr=keys.map(n=>`${cart[n].qty}x ${n.split(" ")[0]}`).join(", ");
    const now=new Date();
    const date=`${String(now.getDate()).padStart(2,"0")}.${String(now.getMonth()+1).padStart(2,"0")}.${now.getFullYear()}`;
    const orderId=Store.addOrder({cust:"Misafir Müşteri",items:itemsStr,total,date,status:"pending"});
    Object.keys(cart).forEach(k=>delete cart[k]);
    appliedCoupon=null; if(couponInput)couponInput.value=""; if(couponMsgEl)couponMsgEl.textContent="";
    updateCartCount(); renderCart(); closeCart();
    showToast(`✅ Siparişiniz alındı! ${orderId}`);
  });

  /* Kopyala buton */
  document.querySelectorAll(".btn-copy-code").forEach(btn => {
    btn.addEventListener("click", e => {
      e.preventDefault();
      navigator.clipboard?.writeText(btn.dataset.code).then(()=>showToast(`📋 "${btn.dataset.code}" kopyalandı!`));
    });
  });

  /* ── SLIDER ── */
  function initSlider() {
    const sc=document.querySelector(".featured-slider-container");
    const cards=document.querySelectorAll(".featured-card");
    const leftBtn=document.getElementById("slider-left");
    const rightBtn=document.getElementById("slider-right");
    const dots=document.querySelectorAll(".slider-dots .dot");
    if (!sc||!cards.length) return;
    let cur=0; const tot=cards.length;

    function go(i) {
      cur=i<0?tot-1:i>=tot?0:i;
      const card=cards[cur];
      sc.scrollTo({left:card.offsetLeft-(sc.offsetWidth/2)+(card.offsetWidth/2),behavior:"smooth"});
      dots.forEach((d,idx)=>d.classList.toggle("active",idx===cur));
    }
    leftBtn?.addEventListener("click",()=>go(cur-1));
    rightBtn?.addEventListener("click",()=>go(cur+1));
    dots.forEach((d,i)=>d.addEventListener("click",()=>go(i)));
    sc.addEventListener("scroll",()=>{
      const center=sc.scrollLeft+sc.offsetWidth/2;
      let cl=0,md=Infinity;
      cards.forEach((c,i)=>{const d=Math.abs(center-(c.offsetLeft+c.offsetWidth/2));if(d<md){md=d;cl=i;}});
      if(cl!==cur){cur=cl;dots.forEach((d,i)=>d.classList.toggle("active",i===cur));}
    },{passive:true});
    let tx=0;
    sc.addEventListener("touchstart",e=>tx=e.touches[0].clientX,{passive:true});
    sc.addEventListener("touchend",e=>{const diff=tx-e.changedTouches[0].clientX;if(Math.abs(diff)>50)go(cur+(diff>0?1:-1));},{passive:true});
    window.addEventListener("resize",()=>go(cur),{passive:true});
    go(0);
    let auto=setInterval(()=>go(cur+1),6000);
    sc.addEventListener("mouseenter",()=>clearInterval(auto));
    sc.addEventListener("mouseleave",()=>{auto=setInterval(()=>go(cur+1),6000);});
  }

  /* ── SMOOTH SCROLL ── */
  document.querySelectorAll("a[href^=\"#\"]").forEach(a=>{
    a.addEventListener("click",function(e){
      const t=document.querySelector(this.getAttribute("href"));
      if(t){e.preventDefault();t.scrollIntoView({behavior:"smooth"});}
    });
  });

  /* ── ADMIN DEĞİŞİKLİKLERİ DİNLE ── */
  Store.onChange(key=>{
    if(key==="meyv_products"){renderProductGrid();renderFeaturedSlider();}
    if(key==="meyv_reviews") renderReviews();
  });

  /* ── İLK RENDER ── */
  renderLogos();
  renderHeroBottles();
  renderProductGrid();
  renderFeaturedSlider();
  renderReviews();

});
