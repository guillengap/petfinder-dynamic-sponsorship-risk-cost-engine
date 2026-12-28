class PetFinderSponsorWidget extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.pets = [];
    this.idx = 0;
  }

  async connectedCallback() {
    const feedUrl = this.getAttribute('feed-url') || 'priority_pets_feed.json';
    const imgBase = this.getAttribute('img-base') || '';
    this.renderSkeleton();

    try {
      const res = await fetch(feedUrl);
      this.pets = await res.json();
      if (this.pets.length > 0) this.renderPet(0, imgBase);
    } catch (err) {
      this.shadowRoot.querySelector('#pet-name').innerText = 'Feed unavailable';
    }
  }

  renderSkeleton() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: inline-block; font-family: system-ui, -apple-system, sans-serif; }
        .card { width: 340px; background: #fff; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px rgba(0,0,0,0.08); overflow: hidden; }
        .img-wrap { position: relative; height: 210px; background: #cbd5e1; }
        img { width: 100%; height: 100%; object-fit: cover; }
        .badge { position: absolute; top: 10px; left: 10px; background: #dc2626; color: #fff; font-size: 11px; font-weight: 700; padding: 5px 10px; border-radius: 99px; }
        .body { padding: 18px; }
        h3 { margin: 0; font-size: 19px; color: #0f172a; }
        .meta { margin: 4px 0 12px; font-size: 13px; color: #64748b; }
        .cost { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 10px 12px; border-radius: 10px; margin-bottom: 12px; }
        .total { font-size: 18px; font-weight: 800; color: #166534; display: block; }
        .split { font-size: 11px; color: #15803d; display: flex; justify-content: space-between; margin-top: 4px; }
        .btn { width: 100%; background: #2563eb; color: #fff; border: none; padding: 11px; border-radius: 10px; font-size: 14px; font-weight: 600; cursor: pointer; }
        .btn:hover { background: #1d4ed8; }
        .nav { display: flex; gap: 8px; margin-top: 8px; }
        .nav button { flex: 1; background: #f1f5f9; border: none; padding: 8px; border-radius: 8px; font-size: 12px; font-weight: 600; color: #334155; cursor: pointer; }
      </style>
      <div class="card">
        <div class="img-wrap">
          <img id="pet-img" src="" alt="Pet">
          <span class="badge" id="risk-badge">Loading...</span>
        </div>
        <div class="body">
          <h3 id="pet-name">Loading...</h3>
          <p class="meta" id="pet-meta"></p>
          <div class="cost">
            <span class="total" id="weekly-cost">$0.00 USD / week</span>
            <div class="split">
              <span id="food-cost">Food: $0.00</span>
              <span id="med-cost">Health: $0.00</span>
            </div>
          </div>
          <button class="btn" id="sponsor-btn">Sponsor this week</button>
          <div class="nav">
            <button id="prev-btn">← Prev</button>
            <button id="next-btn">Next priority →</button>
          </div>
        </div>
      </div>
    `;
  }

  renderPet(i, imgBase) {
    const p = this.pets[i];
    const root = this.shadowRoot;
    root.querySelector('#pet-img').src = imgBase + p.image_rel_path;
    root.querySelector('#risk-badge').innerText = `Long-stay risk: ${p.risk_score_pct}%`;
    root.querySelector('#pet-name').innerText = `${p.name} (${p.species})`;
    root.querySelector('#pet-meta').innerText = `Age: ${p.age_months} mos • ID: ${p.pet_id}`;
    root.querySelector('#weekly-cost').innerText = `$${p.weekly_cost_usd.toFixed(2)} USD / week`;
    root.querySelector('#food-cost').innerText = `Food: $${p.food_usd.toFixed(2)}`;
    root.querySelector('#med-cost').innerText = `Health: $${p.med_usd.toFixed(2)}`;

    root.querySelector('#sponsor-btn').onclick = () => {
      const url = "https://petfinder.my" + p.pet_id + "&amount=" + p.weekly_cost_usd;
      window.open(url, '_blank');
    };
    root.querySelector('#next-btn').onclick = () => {
      this.idx = (this.idx + 1) % this.pets.length;
      this.renderPet(this.idx, imgBase);
    };
    root.querySelector('#prev-btn').onclick = () => {
      this.idx = (this.idx - 1 + this.pets.length) % this.pets.length;
      this.renderPet(this.idx, imgBase);
    };
  }
}

customElements.define('petfinder-sponsor-widget', PetFinderSponsorWidget);
