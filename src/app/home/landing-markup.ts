// Static markup adapted from the supplied landing design.
export const landingMarkup = String.raw`

  <!-- MAIN PAGE WRAPPER -->
  <div class="min-h-screen bg-white">

    <!-- ==================== HERO SECTION ==================== -->
    <header class="px-3 pt-3 sm:px-5 sm:pt-5 max-w-[1440px] mx-auto">
      <div class="relative rounded-[24px] sm:rounded-[30px] overflow-hidden min-h-[680px] lg:min-h-[730px] flex flex-col justify-between shadow-2xl bg-[#0D2C54]">

        <!-- Background Maritime Cargo Ship Image + Branded Orange Container Accent -->
        <div class="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=2000&q=85"
            alt="AtlasFreightShipping ocean cargo container ship on deep blue sea"
            class="w-full h-full object-cover object-center scale-[1.01]"

          />
          <!-- Atmospheric Deep Blue & Sunset Sky Tint -->
          <div class="absolute inset-0 hero-gradient"></div>

          <!-- Signature Branded 'uthao' Container Visual Overlay on Ship Stack (matches mockup identity) -->
          <div class="hidden md:flex absolute right-[13%] top-[18%] lg:right-[15%] lg:top-[16%] pointer-events-none select-none transform -skew-y-3 rotate-[1deg] opacity-95">
            <div class="bg-[#EA5420] container-ribs border border-orange-300/30 shadow-2xl rounded-sm px-6 py-3 lg:px-9 lg:py-4 flex flex-col justify-center">
              <div class="flex items-center justify-between text-[8px] font-mono tracking-widest text-white/75 mb-0.5">
                <span>UTHU 409281 4</span>
                <span>45G1</span>
              </div>
              <span class="text-white font-bold tracking-tight text-4xl lg:text-5xl leading-none drop-shadow-sm">
                uthao
              </span>
            </div>
          </div>
        </div>

        <!-- TOP FLOATING NAVIGATION BAR -->
        <nav class="relative z-30 flex items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
          <!-- Brand Logo -->
          <a href="#" class="flex items-center gap-2 group focus:outline-none">
            <div class="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center group-hover:bg-uthao-orange transition-colors">
              <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
                <path d="M5 4V13C5 16.866 8.13401 20 12 20C15.866 20 19 16.866 19 13V4" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
                <path d="M9.5 4V12.5C9.5 13.8807 10.6193 15 12 15C13.3807 15 14.5 13.8807 14.5 12.5V4" stroke="#F6C945" stroke-width="2.2" stroke-linecap="round"/>
              </svg>
            </div>
            <span class="text-white font-semibold text-xl tracking-tight">AtlasFreightShipping</span>
          </a>

          <!-- Center Translucent Glass Pill Navigation (Desktop) -->
          <div class="hidden lg:flex items-center gap-1 glass-nav rounded-full px-2 py-1.5 text-sm text-white/95">
            <a href="#" class="px-4 py-1.5 rounded-full bg-white/15 font-medium text-white transition">Home</a>

            <!-- Services Dropdown -->
            <div class="relative" id="servicesDropdownWrapper">
              <button
                type="button"
                data-home-action="toggleNavDropdown" data-home-value="servicesMenu"
                class="px-4 py-1.5 rounded-full hover:bg-white/10 transition flex items-center gap-1.5 focus:outline-none"
              >
                <span>Services</span>
                <svg class="w-3.5 h-3.5 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div id="servicesMenu" class="hidden absolute left-0 mt-3 w-64 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/15 shadow-2xl p-2 text-left z-50">
                <a href="#services" data-home-action="closeAllDropdowns" class="flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/10 transition">
                  <span class="w-8 h-8 rounded-lg bg-uthao-orange/20 text-uthao-orange flex items-center justify-center shrink-0 mt-0.5">🚢</span>
                  <div>
                    <p class="text-sm font-medium text-white">Ocean Contract (FCL/LCL)</p>
                    <p class="text-xs text-slate-400">Guaranteed space & fixed rates</p>
                  </div>
                </a>
                <a href="#allocation-portal" data-home-action="closeAllDropdowns" class="flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/10 transition">
                  <span class="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">📊</span>
                  <div>
                    <p class="text-sm font-medium text-white">Allocation Portal</p>
                    <p class="text-xs text-slate-400">Real-time lane telemetry & slots</p>
                  </div>
                </a>
                <a href="#services" data-home-action="closeAllDropdowns" class="flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/10 transition">
                  <span class="w-8 h-8 rounded-lg bg-sky-400/20 text-sky-300 flex items-center justify-center shrink-0 mt-0.5">❄️</span>
                  <div>
                    <p class="text-sm font-medium text-white">Cold Chain & Reefer</p>
                    <p class="text-xs text-slate-400">Temperature-controlled containers</p>
                  </div>
                </a>
                <a href="#services" data-home-action="closeAllDropdowns" class="flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/10 transition">
                  <span class="w-8 h-8 rounded-lg bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">🛃</span>
                  <div>
                    <p class="text-sm font-medium text-white">Customs & Port Clearance</p>
                    <p class="text-xs text-slate-400">Automated digital border filings</p>
                  </div>
                </a>
              </div>
            </div>

            <!-- Resources Dropdown -->
            <div class="relative" id="resourcesDropdownWrapper">
              <button
                type="button"
                data-home-action="toggleNavDropdown" data-home-value="resourcesMenu"
                class="px-4 py-1.5 rounded-full hover:bg-white/10 transition flex items-center gap-1.5 focus:outline-none"
              >
                <span>Resources</span>
                <svg class="w-3.5 h-3.5 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div id="resourcesMenu" class="hidden absolute left-0 mt-3 w-60 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/15 shadow-2xl p-2 text-left z-50">
                <a href="#trade-lanes" data-home-action="closeAllDropdowns" class="block px-3.5 py-2.5 rounded-xl hover:bg-white/10 transition">
                  <p class="text-sm font-medium text-white">Global Trade Lanes</p>
                  <p class="text-xs text-slate-400">Live transit times across 140+ ports</p>
                </a>
                <a href="#allocation-portal" data-home-action="closeAllDropdowns" class="block px-3.5 py-2.5 rounded-xl hover:bg-white/10 transition">
                  <p class="text-sm font-medium text-white">CO₂ Emissions Calculator</p>
                  <p class="text-xs text-slate-400">Green corridor fuel analytics</p>
                </a>
                <button type="button" data-home-action="find-tracking" class="w-full text-left block px-3.5 py-2.5 rounded-xl hover:bg-white/10 transition">
                  <p class="text-sm font-medium text-white">Live Vessel & Container Tracker</p>
                  <p class="text-xs text-slate-400">AIS satellite container milestones</p>
                </button>
              </div>
            </div>

            <a href="#service-overview" class="px-4 py-1.5 rounded-full hover:bg-white/10 transition">About</a>
            <a href="#footer-careers" class="px-4 py-1.5 rounded-full hover:bg-white/10 transition">Career</a>
          </div>

          <!-- Right CTA + Mobile Menu Button -->
          <div class="flex items-center gap-2.5">
            <a href="/signup" class="group inline-flex items-center gap-2.5 glass-nav hover:bg-white/20 text-white text-sm font-medium pl-4 pr-1.5 py-1.5 rounded-full transition-colors duration-200 cursor-pointer"><span>Get Started</span>
              <span class="w-7 h-7 rounded-full bg-black/25 group-hover:bg-black/40 flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M7 17L17 7M17 7H8M17 7V16" />
                </svg>
              </span>
            </a>

            <!-- Mobile Hamburger -->
            <button
              type="button"
              data-home-action="toggleMobileMenu"
              aria-label="Toggle Menu"
              class="lg:hidden w-10 h-10 rounded-full glass-nav flex items-center justify-center text-white hover:bg-white/20 transition"
            >
              <svg id="mobileMenuIcon" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </nav>

        <!-- Mobile Slide-Down Menu -->
        <div id="mobileMenu" class="hidden lg:hidden relative z-30 mx-5 mb-4 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/15 p-4 text-white space-y-2">
          <a href="#" data-home-action="toggleMobileMenu" class="block px-3 py-2 rounded-xl bg-white/10 font-medium">Home</a>
          <a href="#services" data-home-action="toggleMobileMenu" class="block px-3 py-2 rounded-xl hover:bg-white/10">Services</a>
          <a href="#trade-lanes" data-home-action="toggleMobileMenu" class="block px-3 py-2 rounded-xl hover:bg-white/10">Trade Lanes & Resources</a>
          <a href="#service-overview" data-home-action="toggleMobileMenu" class="block px-3 py-2 rounded-xl hover:bg-white/10">About AtlasFreightShipping</a>
          <a href="#footer-careers" data-home-action="toggleMobileMenu" class="block px-3 py-2 rounded-xl hover:bg-white/10">Careers</a>
        </div>

        <!-- HERO BOTTOM CONTENT: HEADLINE (LEFT) + INTERACTIVE WIDGET (RIGHT) -->
        <div class="hero-content relative z-20 px-5 pb-6 sm:px-8 sm:pb-9 flex flex-col lg:flex-row lg:items-end justify-between gap-8">

          <!-- Left Headline Block -->
          <div class="max-w-xl text-white">
            <h1 class="text-4xl sm:text-5xl lg:text-[54px] font-light tracking-[-0.025em] leading-[1.1] text-white drop-shadow-sm">
              Reliable, Trusted Parcel Delivery and Freight Services
            </h1>
          </div>

          <!-- Shipment tracking card -->
          <div id="heroWidget" class="w-full lg:w-[445px] glass-widget rounded-[22px] p-4 sm:p-5 text-white shrink-0">

            <h2 class="text-lg font-semibold mb-4">Track your shipment</h2>
            <form method="get" action="/track" class="space-y-3">
              <div class="glass-input rounded-xl px-3.5 py-3 flex items-center gap-3">
                <svg class="w-4 h-4 text-uthao-gold shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <input
                  type="text"
                  id="trackingNumberInput" name="number" maxlength="12" required aria-label="Tracking number" autocapitalize="characters"
                  placeholder="Tracking number (e.g. AFS-8K2M4Q9X)"
                  class="w-full bg-transparent text-xs sm:text-[13px] text-white placeholder-white/55 focus:outline-none"
                />
              </div>

              <div class="flex items-center justify-between text-[11px] text-white/75 px-1">
                <span>Use the tracking number on your receipt.</span>
              </div>

              <button
                type="submit"
                class="w-full bg-uthao-orange hover:bg-uthao-orangeHover text-white font-medium text-xs sm:text-[13px] rounded-xl py-3 px-4 flex items-center justify-center gap-1.5 shadow-lg shadow-orange-950/30 transition-all cursor-pointer"
              >
                <span>Track Shipment</span>
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M7 17L17 7M17 7H8M17 7V16" />
                </svg>
              </button>
            </form>

          </div>
        </div>
      </div>
    </header>

    <!-- Global logistics brand marks from Simple Icons -->
    <section class="py-12 sm:py-16 px-5 max-w-6xl mx-auto text-center" aria-label="Global logistics brands">
      <p class="text-xs sm:text-sm font-medium text-slate-500 tracking-wide mb-8 sm:mb-10">Package pickup, road transport, sea freight, and final delivery</p>
      <div class="grid grid-cols-2 sm:grid-cols-4 items-center justify-items-center gap-8 sm:gap-10 text-slate-800">
        <svg class="opacity-85" width="96" height="36" viewBox="0 10.3 24 3.4" fill="currentColor" role="img" aria-label="DHL">
          <path d="M4.22 10.303l-.767 1.043h4.18c.21 0 .208.078.105.218-.105.142-.28.39-.386.534-.054.073-.154.207.171.207h1.71l.505-.69c.314-.426.028-1.312-1.095-1.312H4.22zm7.204 0l-1.475 2.002h5.39l1.473-2.002H14.61l-.843 1.146h-.985l.846-1.146h-2.203zm6.105 0l-1.474 2.002h2.334l1.472-2.002H17.53zm-12.845 1.3l-1.54 2.094h3.754c1.24 0 1.932-.844 2.145-1.136h-2.56c-.326 0-.226-.133-.172-.207.107-.143.283-.388.388-.53.104-.14.107-.22-.105-.22h-1.91zM0 12.562v.242h3.398l.176-.242H0zm9.762 0l-.836 1.136h2.203l.836-1.136H9.762zm3.185 0l-.836 1.136h2.203l.836-1.136h-2.203zm2.918 0s-.159.22-.238.326c-.276.374-.033.81.87.81h3.538l.834-1.136h-5.004zm5.408 0l-.177.242H24v-.242h-2.727zM0 13.01v.24h3.068l.178-.24H0zm20.943 0l-.175.24H24v-.24h-3.057zM0 13.457v.24h2.74l.176-.24H0zm20.615 0l-.177.24H24v-.24h-3.385z" />
        </svg>
        <svg class="opacity-85" width="96" height="36" viewBox="0 8.7 24 6.6" fill="currentColor" role="img" aria-label="FedEx">
          <path d="M22.498 14.298c-.016-.414.345-.751.75-.755a.745.745 0 0 1 .752.755.755.755 0 0 1-.751.745c-.395.002-.759-.346-.751-.745zm.759-.083c.067-.02.164-.042.162-.13.007-.09-.086-.133-.162-.134h-.163v.263c0 .001.165-.002.163.001zm-.163.107v.418h-.14v-.91h.327c.156-.021.294.092.286.253a.218.218 0 0 1-.156.19c.162.083.108.322.173.467h-.156a2.355 2.355 0 0 1-.04-.205c-.018-.093-.047-.229-.17-.213h-.124zm.76-.024a.603.603 0 0 0-.605-.632c-.338-.012-.62.302-.605.632a.619.619 0 0 0 .605.622.61.61 0 0 0 .605-.622zm-5.052-.579l-.878 1.008h-1.306l1.559-1.745-1.56-1.75h1.355l.902.997.878-.998h1.306l-1.543 1.743 1.559 1.753h-1.371l-.901-1.008zm-4.703-.352v-.827h1.904v-1.506l1.724 1.948-1.724 1.941v-1.556h-1.904zm1.56 1.36h-3.2V9.044h3.224v1.024H13.77v1.163h1.888v.958h-1.904v1.522h1.904v1.016zm-5.705-.655c-.54.017-.878-.552-.877-1.04-.01-.507.307-1.123.878-1.105.579-.025.871.6.845 1.103.023.501-.29 1.062-.846 1.042zM4.743 12.41c.076-.358.403-.67.78-.663a.788.788 0 0 1 .803.663H4.743zm15.182.564l1.815-2.047h-2.125l-.74.844-.763-.844h-4.037v-.548h1.912V8.741H10.84v2.58c-.362-.448-.981-.559-1.526-.492-.782.123-1.427.762-1.634 1.514-.254-.958-1.179-1.588-2.157-1.554-.781.009-1.6.365-1.987 1.071v-.818h-1.87v-.9h2.043v-1.4H0v6.287h1.666v-2.644h1.666a7.59 7.59 0 0 0-.082.622c-.013 1.232 1.042 2.27 2.274 2.236a2.204 2.204 0 0 0 2.157-1.432H6.254c-.14.268-.441.38-.73.36-.457.009-.83-.417-.829-.86h2.914c.083 1.027.988 1.966 2.043 1.947a1.53 1.53 0 0 0 1.19-.639v.41h7.215l.754-.86.754.86h2.192l-1.832-2.055z" />
        </svg>
        <svg class="opacity-85" width="96" height="36" viewBox="1.8 0 20.4 24" fill="currentColor" role="img" aria-label="UPS">
          <path d="M11.668 14.544l-.028-5.226c.138-.055.387-.111.608-.111.995 0 1.41.774 1.41 2.682 0 1.853-.47 2.765-1.438 2.765-.22 0-.441-.055-.552-.11zM3.124 7.438c4.203-3.843 9.29-4.866 14.018-4.866 1.3 0 2.544.083 3.76.194h-.028v11.253c0 2.184-.774 3.926-2.295 5.171-1.355 1.134-5.447 2.959-6.581 3.456-1.161-.525-5.253-2.378-6.581-3.456-1.493-1.244-2.295-3.014-2.295-5.171V7.438zm12.664 2.599c.028.912.276 1.576 1.687 2.406.747.442 1.051.747 1.051 1.272 0 .581-.387.94-1.023.94-.553 0-1.189-.304-1.631-.691v1.576c.553.304 1.217.525 1.88.525 1.687 0 2.433-1.189 2.461-2.267.028-.995-.249-1.742-1.659-2.571-.608-.387-1.134-.636-1.106-1.244 0-.581.525-.802.995-.802.581 0 1.161.332 1.521.691V8.378c-.304-.221-.94-.581-1.88-.553-1.135.028-2.296.829-2.296 2.212zm-5.834 9.484h1.714l-.028-3.594c.166.028.415.083.774.083 1.908 0 2.986-1.687 2.986-4.175 0-2.461-1.106-4.009-3.152-4.009-.94 0-1.687.221-2.295.608v11.087zm-5.945-6.166c0 1.797.829 2.71 2.516 2.71 1.051 0 1.908-.249 2.571-.691V7.991H7.41v6.387c-.194.138-.47.221-.802.221-.774 0-.885-.719-.885-1.189V7.991H4.009v5.364zM22.12 2.295v11.723c0 2.516-.94 4.645-2.765 6.111-1.549 1.3-6.332 3.429-7.355 3.871-1.023-.442-5.806-2.571-7.355-3.843-1.797-1.465-2.765-3.594-2.765-6.111V2.295C4.756.747 8.074 0 12 0s7.244.747 10.12 2.295zm-.304.221c-2.71-1.465-6-2.184-9.788-2.184s-7.079.746-9.788 2.184v11.502c0 2.433.912 4.452 2.627 5.862 1.576 1.3 6.581 3.484 7.161 3.76.581-.249 5.585-2.433 7.161-3.733 1.714-1.41 2.627-3.429 2.627-5.862V2.516zm-2.433 20.295c0 .47-.387.829-.829.829a.831.831 0 0 1-.829-.829c0-.47.387-.829.829-.829.441 0 .801.359.829.829zm-.166 0a.679.679 0 0 0-.664-.691c-.359 0-.664.332-.664.691 0 .359.304.664.664.664a.673.673 0 0 0 .664-.664zm-.553.055c.028.055.304.442.304.442h-.221s-.276-.387-.276-.415h-.028v.415h-.194v-.995l.304-.028c.249 0 .332.166.332.304s-.083.25-.221.277zm.027-.276c0-.055 0-.138-.166-.138h-.083v.304h.028c.194 0 .221-.083.221-.166z" />
        </svg>
        <svg class="opacity-85" width="96" height="36" viewBox="1.7 0 20.6 24" fill="currentColor" role="img" aria-label="DPD">
          <path d="M16.01 10.71a.364.364 0 01-.343-.006l-.558-.331a.43.43 0 01-.182-.312l-.014-.65a.363.363 0 01.165-.3l6.7-3.902L12.377.085A.799.799 0 0012 0a.798.798 0 00-.377.085l-9.4 5.124 10.53 6.13c.098.054.172.181.172.295v8.944c0 .112-.08.241-.178.294l-.567.315c-.171.062-.256.043-.361 0l-.569-.315a.362.362 0 01-.175-.294v-7.973a.223.223 0 00-.095-.156L1.702 7.048v10.579c0 .236.167.528.371.648l9.556 5.636c.102.06.237.09.371.089a.745.745 0 00.371-.09l9.557-5.635a.835.835 0 00.37-.648V7.047Z" />
        </svg>
      </div>
    </section>

    <!-- ==================== SERVICE OVERVIEW SECTION (MOCKUP MATCH) ==================== -->
    <section id="service-overview" class="py-10 sm:py-16 px-5 sm:px-8 max-w-6xl mx-auto">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

        <!-- Left Text Column -->
        <div class="lg:col-span-5 space-y-5">
          <span class="inline-block bg-uthao-orange text-white text-xs font-medium px-3.5 py-1.5 rounded-full shadow-sm">
            Service Overview
          </span>

          <h2 class="text-3xl sm:text-4xl font-normal tracking-[-0.02em] leading-[1.18] text-slate-900">
            Package delivery and freight logistics
          </h2>

          <p class="text-sm sm:text-[15px] leading-relaxed text-slate-500">
            We move packages by van and truck, from pickup through the final delivery. Sea freight is also available for shipments that need it.
          </p>

          <p class="text-sm sm:text-[15px] leading-relaxed text-slate-500">
            Use the tracking number on your receipt to see where your shipment is in its journey.
          </p>

          <div class="pt-3">
            <button
              type="button"
              data-home-action="openBookingModal"
              class="group inline-flex items-center gap-3 bg-slate-950 hover:bg-slate-800 text-white text-sm font-medium pl-5 pr-2 py-2 rounded-full transition-all duration-200 shadow-md cursor-pointer"
            >
              <span>Ship now</span>
              <span class="w-7 h-7 rounded-full bg-white/15 group-hover:bg-uthao-orange flex items-center justify-center transition-colors">
                <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M7 17L17 7M17 7H8M17 7V16" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        <!-- Right Asymmetric 3-Photo Bento Collage (Exact Mockup Composition) -->
        <div class="lg:col-span-7">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 h-auto sm:h-[430px]">

            <!-- Road delivery photo -->
            <div class="relative rounded-[20px] overflow-hidden h-[280px] sm:h-full group shadow-md">
              <img
                src="/logistics-van-loading.webp"
                alt="Logistics workers loading packages into a delivery van" style="object-position: 74% center"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"

              />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent opacity-80"></div>
              <div class="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white text-xs">
                <span class="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md">Road Delivery</span>
                <span class="font-medium text-white/90">Parcel Pickup</span>
              </div>
            </div>

            <!-- Right Stacked 2 Cards -->
            <div class="grid grid-rows-2 gap-4 h-[420px] sm:h-full">

              <!-- Top-Right Card: Suspended Orange 'uthao' Container -->
              <div class="relative rounded-[20px] overflow-hidden group shadow-md bg-[#D94E1F]">
                <img
                  src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=85"
                  alt="Suspended orange shipping container"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-85"

                />
                <!-- Signature 'uthao' Branded Container Panel -->
                <div class="absolute inset-x-6 top-6 bottom-5 bg-[#E35322]/95 container-ribs rounded-md border border-white/25 shadow-xl flex flex-col justify-between p-3.5 transform group-hover:-translate-y-0.5 transition-transform">
                  <div class="flex justify-between items-center text-[9px] font-mono text-white/80">
                    <span>ATLASFREIGHTSHIPPING</span>
                    <span>ISO 40' HC</span>
                  </div>
                  <div class="text-center my-auto">
                    <span class="text-white font-bold text-3xl sm:text-4xl tracking-tight">Atlas</span>
                  </div>
                  <div class="h-1 w-12 bg-uthao-gold rounded-full mx-auto"></div>
                </div>
              </div>

              <!-- Bottom-Right Card: Side Profile Loaded Cargo Ship -->
              <div class="relative rounded-[20px] overflow-hidden group shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1605745341112-85968b19335b?auto=format&fit=crop&w=800&q=85"
                  alt="Loaded cargo container ship sailing on open water"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"

                />
                <div class="absolute inset-0 bg-gradient-to-tr from-slate-950/55 via-transparent to-transparent"></div>
                <div class="absolute bottom-3 left-3.5 text-white">
                  <p class="text-xs font-medium">Sea Freight</p>
                  <p class="text-[11px] text-white/75">Ocean transport for cargo</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== CORE MARITIME SERVICES GRID ==================== -->
    <section id="services" class="py-16 sm:py-20 bg-slate-50/80 border-y border-slate-100">
      <div class="max-w-6xl mx-auto px-5 sm:px-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span class="inline-block bg-orange-100 text-uthao-orange text-xs font-semibold px-3.5 py-1.5 rounded-full mb-3">
              End-to-End Capabilities
            </span>
            <h2 class="text-3xl sm:text-4xl font-normal tracking-tight text-slate-900">
              Engineered for resilient supply chains
            </h2>
          </div>
          <p class="text-sm text-slate-500 max-w-md">
            Vans and trucks handle parcel pickups and deliveries. Sea freight connects shipments that travel by ocean.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <!-- Card 1 -->
          <div class="bg-white rounded-[22px] p-6 border border-slate-200/70 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div class="w-11 h-11 rounded-2xl bg-orange-50 text-uthao-orange flex items-center justify-center mb-5">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 17l1.5 2h15l1.5-2M5 17V9a2 2 0 012-2h10a2 2 0 012 2v8M9 7V4h6v3" />
                </svg>
              </div>
              <h3 class="text-lg font-semibold text-slate-900 mb-2">Ocean Contract FCL & LCL</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Lock in predictable multi-quarter rates and guaranteed equipment allocation across major East-West and North-South maritime corridors.
              </p>
            </div>
            <button type="button" data-home-action="openBookingModal" data-home-value="Ocean Contract FCL/LCL" class="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-uthao-orange transition cursor-pointer">
              <span>Request Contract Rate</span>
              <span>↗</span>
            </button>
          </div>

          <!-- Card 2 -->
          <div class="bg-white rounded-[22px] p-6 border border-slate-200/70 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div class="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 class="text-lg font-semibold text-slate-900 mb-2">Allocation Portal</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Manage weekly TEU commitments, forecast port dwell times, and adjust vessel departures from one unified analytics command center.
              </p>
            </div>
            <a href="#allocation-portal" class="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-uthao-orange transition">
              <span>Explore Live Portal</span>
              <span>↗</span>
            </a>
          </div>

          <!-- Card 3 -->
          <div class="bg-white rounded-[22px] p-6 border border-slate-200/70 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div class="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-5">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M2 6h13v11H2zM15 10h4l3 4v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                </svg>
              </div>
              <h3 class="text-lg font-semibold text-slate-900 mb-2">Road Transport & Parcel Delivery</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Vans and trucks move packages from pickup through local and regional delivery.
              </p>
            </div>
            <button type="button" data-home-action="openBookingModal" data-home-value="Road Transport & Parcel Delivery" class="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-uthao-orange transition cursor-pointer">
              <span>Request road shipping</span>
              <span>↗</span>
            </button>
          </div>

          <!-- Card 4 -->
          <div class="bg-white rounded-[22px] p-6 border border-slate-200/70 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div class="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 class="text-lg font-semibold text-slate-900 mb-2">Customs & Port Clearance</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Pre-arrival electronic manifest filing and bonded drayage reduce port congestion delays by up to 42% across major hubs.
              </p>
            </div>
            <button type="button" data-home-action="openBookingModal" data-home-value="Customs & Port Clearance" class="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-uthao-orange transition cursor-pointer">
              <span>Consult Trade Desk</span>
              <span>↗</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== GLOBAL FLEET METRICS & INTERACTIVE TRADE LANES ==================== -->
    <section id="trade-lanes" class="py-16 sm:py-24 px-5 sm:px-8 max-w-6xl mx-auto">

      <!-- Top Metrics Row -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-14 border-b border-slate-200/80">
        <div>
          <p class="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">140<span class="text-uthao-orange">+</span></p>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">Direct Global Ports Connected</p>
        </div>
        <div>
          <p class="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">99.2<span class="text-uthao-orange">%</span></p>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">Schedule Reliability Index</p>
        </div>
        <div>
          <p class="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">2.4<span class="text-uthao-orange">M</span></p>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">Annual TEU Vessel Capacity</p>
        </div>
        <div>
          <p class="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">-28<span class="text-uthao-orange">%</span></p>
          <p class="text-xs sm:text-sm text-slate-500 mt-1">Lower CO₂ per Container-Mile</p>
        </div>
      </div>

      <!-- Interactive Trade Corridor Explorer -->
      <div class="pt-14">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span class="text-xs font-semibold uppercase tracking-wider text-uthao-orange">Live Corridor Explorer</span>
            <h3 class="text-2xl sm:text-3xl font-normal text-slate-900 mt-1">Explore primary ocean trade lanes</h3>
          </div>

          <!-- Corridor Filter Pills -->
          <div class="flex flex-wrap gap-2" id="corridorTabs">
            <button type="button" data-home-action="selectCorridor" data-home-value="transatlantic" data-corridor="transatlantic" class="corridor-btn px-4 py-2 rounded-full text-xs font-medium bg-slate-900 text-white transition cursor-pointer">
              Trans-Atlantic & Asia
            </button>
            <button type="button" data-home-action="selectCorridor" data-home-value="asiaeurope" data-corridor="asiaeurope" class="corridor-btn px-4 py-2 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer">
              Asia – Northern Europe
            </button>
            <button type="button" data-home-action="selectCorridor" data-home-value="westafrica" data-corridor="westafrica" class="corridor-btn px-4 py-2 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer">
              Europe – West Africa
            </button>
          </div>
        </div>

        <!-- Corridor Visual Card -->
        <div id="corridorDisplay" class="rounded-[24px] bg-gradient-to-br from-[#0B1F3A] via-[#112E54] to-[#173F73] text-white p-6 sm:p-8 shadow-xl">
          <div data-corridor-card="transatlantic">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/15">
          <div>
            <span class="inline-block text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-uthao-orange text-white mb-2">
              Sample flagship route
            </span>
            <h4 class="text-2xl sm:text-3xl font-medium text-white">Boston (BOCGP) ↔ Singapore (SGSIN)</h4>
          </div>
          <button
            type="button"
            data-home-action="openBookingModal" data-home-value="Ocean Contract FCL/LCL"
            class="self-start lg:self-auto bg-uthao-gold hover:bg-uthao-goldHover text-slate-950 font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition cursor-pointer"
          >
            Lock Rate on This Lane ↗
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6">
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Avg Transit Time</p>
            <p class="text-lg font-semibold text-white mt-1">26 Days</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Sailing Frequency</p>
            <p class="text-lg font-semibold text-white mt-1">2x Weekly Sailings</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Deployed Fleet</p>
            <p class="text-sm font-semibold text-white mt-1.5">6 Ultra-Large Neo-Panamax Vessels</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Schedule Reliability</p>
            <p class="text-lg font-semibold text-emerald-400 mt-1">99.4% On-Time Arrival</p>
          </div>
        </div>

        <div>
          <p class="text-xs text-slate-300 mb-3">Port Rotation Sequence:</p>
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Boston (BOCGP)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">New York (USNYC)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Rotterdam (NLRTM)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Suez Transit</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Singapore (SGSIN)</span></div></div></div>
<div data-corridor-card="asiaeurope" class="hidden">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/15">
          <div>
            <span class="inline-block text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-uthao-orange text-white mb-2">
              Sample Asia–Europe route
            </span>
            <h4 class="text-2xl sm:text-3xl font-medium text-white">Shanghai (CNSHA) ↔ Rotterdam (NLRTM)</h4>
          </div>
          <button
            type="button"
            data-home-action="openBookingModal" data-home-value="Ocean Contract FCL/LCL"
            class="self-start lg:self-auto bg-uthao-gold hover:bg-uthao-goldHover text-slate-950 font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition cursor-pointer"
          >
            Lock Rate on This Lane ↗
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6">
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Avg Transit Time</p>
            <p class="text-lg font-semibold text-white mt-1">28 Days</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Sailing Frequency</p>
            <p class="text-lg font-semibold text-white mt-1">3x Weekly Sailings</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Deployed Fleet</p>
            <p class="text-sm font-semibold text-white mt-1.5">9 Bio-LNG Dual-Fuel Vessels</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Schedule Reliability</p>
            <p class="text-lg font-semibold text-emerald-400 mt-1">99.1% On-Time Arrival</p>
          </div>
        </div>

        <div>
          <p class="text-xs text-slate-300 mb-3">Port Rotation Sequence:</p>
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Shanghai (CNSHA)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Ningbo (CNNGB)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Singapore (SGSIN)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Tangier Med (MAPTM)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Rotterdam (NLRTM)</span></div></div></div>
<div data-corridor-card="westafrica" class="hidden">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/15">
          <div>
            <span class="inline-block text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-uthao-orange text-white mb-2">
              Sample West Africa route
            </span>
            <h4 class="text-2xl sm:text-3xl font-medium text-white">Rotterdam (NLRTM) ↔ Lagos Apapa (NGAPP)</h4>
          </div>
          <button
            type="button"
            data-home-action="openBookingModal" data-home-value="Ocean Contract FCL/LCL"
            class="self-start lg:self-auto bg-uthao-gold hover:bg-uthao-goldHover text-slate-950 font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition cursor-pointer"
          >
            Lock Rate on This Lane ↗
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6">
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Avg Transit Time</p>
            <p class="text-lg font-semibold text-white mt-1">14 Days</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Sailing Frequency</p>
            <p class="text-lg font-semibold text-white mt-1">Weekly Fixed-Day</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Deployed Fleet</p>
            <p class="text-sm font-semibold text-white mt-1.5">4 High-Reefer Capacity Vessels</p>
          </div>
          <div class="bg-white/5 rounded-2xl p-4">
            <p class="text-xs text-slate-300">Schedule Reliability</p>
            <p class="text-lg font-semibold text-emerald-400 mt-1">98.9% On-Time Arrival</p>
          </div>
        </div>

        <div>
          <p class="text-xs text-slate-300 mb-3">Port Rotation Sequence:</p>
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Rotterdam (NLRTM)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Antwerp (BEANR)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Algeciras (ESALG)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Tema (GHTEM)</span><span class="text-uthao-gold font-bold">→</span><span class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-white border border-white/10">Lagos Apapa (NGAPP)</span></div></div></div>
        </div>
      </div>
    </section>

    <!-- ==================== ALLOCATION PORTAL INTERACTIVE PREVIEW ==================== -->
    <section id="allocation-portal" class="py-16 sm:py-20 bg-slate-950 text-white">
      <div class="max-w-6xl mx-auto px-5 sm:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

          <div class="lg:col-span-5 space-y-5">
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-uthao-gold text-xs font-medium">
              <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
              Allocation Portal v4.2
            </span>
            <h2 class="text-3xl sm:text-4xl font-light tracking-tight leading-tight">
              Real-time data on all your ocean lanes
            </h2>
            <p class="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              Eliminate spreadsheet guesswork. Monitor contracted TEU utilization, lock spot surcharges, and receive automated ETA variance alerts directly from vessel AIS transponders.
            </p>
            <ul class="space-y-3 text-sm text-slate-300 pt-1">
              <li class="flex items-center gap-2.5">
                <span class="w-5 h-5 rounded-full bg-uthao-orange/20 text-uthao-orange flex items-center justify-center text-xs">✓</span>
                <span>Guaranteed weekly slot protection during peak season</span>
              </li>
              <li class="flex items-center gap-2.5">
                <span class="w-5 h-5 rounded-full bg-uthao-orange/20 text-uthao-orange flex items-center justify-center text-xs">✓</span>
                <span>Instant Bill of Lading & customs manifest downloads</span>
              </li>
              <li class="flex items-center gap-2.5">
                <span class="w-5 h-5 rounded-full bg-uthao-orange/20 text-uthao-orange flex items-center justify-center text-xs">✓</span>
                <span>Verified Scope 3 carbon ledger per shipment</span>
              </li>
            </ul>
            <div class="pt-2">
              <button
                type="button"
                data-home-action="openBookingModal" data-home-value="Allocation Portal Onboarding"
                class="inline-flex items-center gap-2.5 bg-uthao-orange hover:bg-uthao-orangeHover text-white text-sm font-medium px-5 py-3 rounded-full transition cursor-pointer"
              >
                <span>Request Portal Demo</span>
                <span>↗</span>
              </button>
            </div>
          </div>

          <!-- Interactive Mini-Dashboard UI -->
          <div class="lg:col-span-7">
            <div class="rounded-[24px] bg-slate-900 border border-white/10 p-5 sm:p-6 shadow-2xl">
              <!-- Dashboard Top Bar -->
              <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div class="flex items-center gap-2.5">
                  <div class="w-3 h-3 rounded-full bg-rose-500"></div>
                  <div class="w-3 h-3 rounded-full bg-amber-400"></div>
                  <div class="w-3 h-3 rounded-full bg-emerald-400"></div>
                  <span class="text-xs font-medium text-slate-400 ml-2">uthao.io / allocation-portal / Q3-lanes</span>
                </div>
                <span class="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-medium">
                  ● All Vessels On Schedule
                </span>
              </div>

              <!-- KPI Mini Cards -->
              <div class="grid grid-cols-3 gap-3 my-5">
                <div class="rounded-2xl bg-white/5 p-3.5 border border-white/5">
                  <p class="text-[11px] text-slate-400">Contracted Allocation</p>
                  <p class="text-lg sm:text-xl font-semibold text-white mt-1">1,480 <span class="text-xs font-normal text-slate-400">TEU</span></p>
                  <p class="text-[11px] text-emerald-400 mt-1">94% Utilized</p>
                </div>
                <div class="rounded-2xl bg-white/5 p-3.5 border border-white/5">
                  <p class="text-[11px] text-slate-400">Active Voyages</p>
                  <p class="text-lg sm:text-xl font-semibold text-white mt-1">18 <span class="text-xs font-normal text-slate-400">Ships</span></p>
                  <p class="text-[11px] text-uthao-gold mt-1">3 Arriving in 48h</p>
                </div>
                <div class="rounded-2xl bg-white/5 p-3.5 border border-white/5">
                  <p class="text-[11px] text-slate-400">Locked Rate Avg</p>
                  <p class="text-lg sm:text-xl font-semibold text-white mt-1">$2,410 <span class="text-xs font-normal text-slate-400">/FEU</span></p>
                  <p class="text-[11px] text-sky-400 mt-1">Protected thru Q4</p>
                </div>
              </div>

              <!-- Interactive Lane Utilization Bars -->
              <div class="space-y-3.5">
                <div class="flex items-center justify-between text-xs text-slate-400">
                  <span>Active Contract Lanes</span>
                  <span>Weekly Slot Fill</span>
                </div>

                <div class="p-3.5 rounded-2xl bg-white/[0.04] border border-white/5">
                  <div class="flex justify-between text-xs font-medium mb-2">
                    <span>BOCGP (Boston) → SGSIN (Singapore)</span>
                    <span class="text-uthao-gold">420 / 450 TEU (93%)</span>
                  </div>
                  <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-uthao-orange to-uthao-gold rounded-full" style="width: 93%"></div>
                  </div>
                </div>

                <div class="p-3.5 rounded-2xl bg-white/[0.04] border border-white/5">
                  <div class="flex justify-between text-xs font-medium mb-2">
                    <span>CNSHA (Shanghai) → NLRTM (Rotterdam)</span>
                    <span class="text-emerald-400">610 / 650 TEU (94%)</span>
                  </div>
                  <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div class="h-full bg-emerald-400 rounded-full" style="width: 94%"></div>
                  </div>
                </div>

                <div class="p-3.5 rounded-2xl bg-white/[0.04] border border-white/5">
                  <div class="flex justify-between text-xs font-medium mb-2">
                    <span>NLRTM (Rotterdam) → NGAPP (Lagos Apapa)</span>
                    <span class="text-sky-400">340 / 380 TEU (89%)</span>
                  </div>
                  <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div class="h-full bg-sky-400 rounded-full" style="width: 89%"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ==================== FOOTER ==================== -->
    <footer id="footer-careers" class="bg-[#071324] text-slate-300 pt-16 pb-10 border-t border-white/10">
      <div class="max-w-6xl mx-auto px-5 sm:px-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">

          <!-- Brand & Newsletter -->
          <div class="lg:col-span-5 space-y-4">
            <a href="#" class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-lg bg-uthao-orange flex items-center justify-center">
                <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
                  <path d="M5 4V13C5 16.866 8.13401 20 12 20C15.866 20 19 16.866 19 13V4" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
                </svg>
              </div>
              <span class="text-white font-semibold text-xl tracking-tight">AtlasFreightShipping</span>
            </a>
            <p class="text-sm text-slate-400 max-w-sm leading-relaxed">
              Package pickup, road transport, sea freight, and final delivery. Track your shipment with the number on your receipt.
            </p>

            <!-- Newsletter Form -->
            <form method="post" data-home-submit="handleNewsletterSubmit" class="pt-2 max-w-sm">
              <label for="newsletterEmail" class="block text-xs font-medium text-slate-300 mb-2">
                Subscribe to Shipping & Logistics Updates
              </label>
              <div class="flex gap-2">
                <input
                  type="email"
                  id="newsletterEmail"
                  required
                  placeholder="supplychain@company.com"
                  class="flex-1 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-uthao-orange"
                />
                <button
                  type="submit"
                  class="bg-uthao-orange hover:bg-uthao-orangeHover text-white text-xs font-medium px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  Subscribe
                </button>
              </div>
              <p id="newsletterFeedback" role="status" class="hidden text-xs text-emerald-400 mt-2"></p>
            </form>
          </div>

          <!-- Navigation Links -->
          <div class="lg:col-span-2 space-y-2.5 text-sm">
            <p class="text-white font-semibold mb-3">Solutions</p>
            <a href="#services" class="block text-slate-400 hover:text-white transition">Ocean Contract</a>
            <a href="#allocation-portal" class="block text-slate-400 hover:text-white transition">Allocation Portal</a>
            <a href="#services" class="block text-slate-400 hover:text-white transition">Road Transport</a>
            <a href="#services" class="block text-slate-400 hover:text-white transition">Customs Brokerage</a>
          </div>

          <div class="lg:col-span-2 space-y-2.5 text-sm">
            <p class="text-white font-semibold mb-3">Major Hubs</p>
            <a href="#trade-lanes" class="block text-slate-400 hover:text-white transition">Singapore (SGSIN)</a>
            <a href="#trade-lanes" class="block text-slate-400 hover:text-white transition">Rotterdam (NLRTM)</a>
            <a href="#trade-lanes" class="block text-slate-400 hover:text-white transition">Boston (BOCGP)</a>
            <a href="#trade-lanes" class="block text-slate-400 hover:text-white transition">Lagos Apapa (NGAPP)</a>
          </div>

          <div class="lg:col-span-3 space-y-2.5 text-sm">
            <p class="text-white font-semibold mb-3">Company & Careers</p>
            <a href="#service-overview" class="block text-slate-400 hover:text-white transition">About AtlasFreightShipping</a>
            <a href="#trade-lanes" class="block text-slate-400 hover:text-white transition">Green Fuel Initiative</a>
            <button type="button" data-home-action="openBookingModal" data-home-value="Maritime Careers Inquiry" class="text-left text-slate-400 hover:text-white transition flex items-center gap-2 cursor-pointer">
              <span>Careers at Sea & Shore</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-uthao-orange/20 text-uthao-orange font-semibold">Hiring</span>
            </button>
          </div>
        </div>

        <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 AtlasFreightShipping. All rights reserved.</p>
          <div class="flex items-center gap-6"><a href="/login" class="hover:text-slate-300 transition">Log in</a>



          </div>
        </div>
      </div>
    </footer>
  </div>

  <!-- ==================== GET STARTED / SHIP NOW BOOKING MODAL ==================== -->
  <div id="bookingModal" role="dialog" aria-modal="true" aria-label="Booking preview" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
    <div class="bg-white rounded-[24px] max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 sm:p-7 relative">
      <div class="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <span class="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-slate-900 text-white mb-1.5">
            Booking preview
          </span>
          <h3 class="text-xl sm:text-2xl font-semibold text-slate-900">Ship with AtlasFreightShipping</h3>
          <p class="text-xs sm:text-sm text-slate-500 mt-0.5">Explore the booking form. Live booking is unavailable.</p>
        </div>
        <button
          type="button"
          data-home-action="closeModal" data-home-value="bookingModal"
          aria-label="Close booking modal"
          class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer"
        >
          ✕
        </button>
      </div>

      <form id="bookingForm" method="post" data-home-submit="submitBookingForm" class="pt-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input type="text" required placeholder="Elena Vance" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-uthao-orange" />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Company Email</label>
            <input type="email" required placeholder="elena@enterprise.com" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-uthao-orange" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Service Type</label>
            <select id="bookingServiceType" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-uthao-orange">
              <option value="Ocean Contract FCL/LCL">Ocean Contract (FCL / LCL)</option>
              <option value="Allocation Portal Onboarding">Allocation Portal Onboarding</option>
              <option value="Road Transport & Parcel Delivery">Road Transport & Parcel Delivery</option>
              <option value="Customs & Port Clearance">Customs & Port Clearance</option>
              <option value="Maritime Careers Inquiry">Maritime Careers Inquiry</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Container Volume</label>
            <select class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-uthao-orange">
              <option>1–5 FEU (40' High Cube)</option>
              <option>5–25 FEU / Month</option>
              <option>25–100+ FEU Enterprise Contract</option>
              <option>LCL Consolidated Pallet Cargo</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Trade Lane / Notes</label>
          <input type="text" id="bookingLaneInput" placeholder="e.g. Boston (BOCGP) to Singapore (SGSIN)" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-uthao-orange" />
        </div>

        <button
          type="submit"
          class="w-full bg-uthao-orange hover:bg-uthao-orangeHover text-white font-medium text-sm py-3 rounded-xl shadow-lg shadow-orange-500/25 transition cursor-pointer"
        >
          Confirm Quote & Lock Slot ↗
        </button>
      </form>

      <!-- Confirmation Message -->
      <p id="bookingConfirmation" class="hidden py-4 text-sm text-slate-700" role="status">Live booking is unavailable. No request was submitted.</p>
    </div>
  </div>
`
