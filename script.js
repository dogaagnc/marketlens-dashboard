const defaultCampaigns = [
  { name: "Instagram Awareness", visitors: 5200, conversions: 180, cost: 750, revenue: 2200 },
  { name: "Google Search Ads", visitors: 3100, conversions: 260, cost: 980, revenue: 4100 },
  { name: "Email Retargeting", visitors: 1700, conversions: 210, cost: 250, revenue: 3300 },
  { name: "TikTok Product Launch", visitors: 6800, conversions: 320, cost: 1250, revenue: 5200 }
];

let campaigns = JSON.parse(localStorage.getItem("campaigns")) || defaultCampaigns;

const form = document.getElementById("campaignForm");
const table = document.getElementById("campaignTable");
const resetBtn = document.getElementById("resetBtn");
const exportBtn = document.getElementById("exportBtn");
const chart = document.getElementById("chart");

const totalRevenueEl = document.getElementById("totalRevenue");
const totalCostEl = document.getElementById("totalCost");
const avgConversionEl = document.getElementById("avgConversion");
const avgCpaEl = document.getElementById("avgCpa");
const heroRoiEl = document.getElementById("heroRoi");
const smartInsightEl = document.getElementById("smartInsight");
const bestCampaignEl = document.getElementById("bestCampaign");
const topRevenueCampaignEl = document.getElementById("topRevenueCampaign");

function money(value) {
  return "$" + Number(value).toLocaleString();
}

function percent(value) {
  return value.toFixed(1) + "%";
}

function calculateCampaign(campaign) {
  const conversionRate = (campaign.conversions / campaign.visitors) * 100;
  const cpa = campaign.conversions === 0 ? 0 : campaign.cost / campaign.conversions;
  const roi = campaign.cost === 0 ? 0 : ((campaign.revenue - campaign.cost) / campaign.cost) * 100;

  return {
    ...campaign,
    conversionRate,
    cpa,
    roi
  };
}

function saveCampaigns() {
  localStorage.setItem("campaigns", JSON.stringify(campaigns));
}

function renderChart(calculatedCampaigns) {
  const maxRoi = Math.max(...calculatedCampaigns.map(item => Math.max(item.roi, 0)), 1);

  chart.innerHTML = calculatedCampaigns.map(item => {
    const width = Math.max((Math.max(item.roi, 0) / maxRoi) * 100, 2);

    return `
      <div class="chart-row">
        <strong>${item.name}</strong>
        <div class="bar-track">
          <div class="bar" style="width:${width}%"></div>
        </div>
        <span class="${item.roi >= 0 ? "positive" : "negative"}">${percent(item.roi)}</span>
      </div>
    `;
  }).join("");
}

function renderInsights(calculatedCampaigns) {
  const bestRoi = calculatedCampaigns.reduce((best, current) => current.roi > best.roi ? current : best, calculatedCampaigns[0]);
  const topRevenue = calculatedCampaigns.reduce((best, current) => current.revenue > best.revenue ? current : best, calculatedCampaigns[0]);

  bestCampaignEl.textContent = bestRoi.name;
  topRevenueCampaignEl.textContent = topRevenue.name;

  smartInsightEl.textContent =
    `${bestRoi.name} has the strongest ROI at ${percent(bestRoi.roi)}. ` +
    `This means it creates the highest return compared to its advertising cost.`;
}

function renderDashboard() {
  const calculated = campaigns.map(calculateCampaign);

  const totalRevenue = calculated.reduce((sum, item) => sum + item.revenue, 0);
  const totalCost = calculated.reduce((sum, item) => sum + item.cost, 0);
  const totalVisitors = calculated.reduce((sum, item) => sum + item.visitors, 0);
  const totalConversions = calculated.reduce((sum, item) => sum + item.conversions, 0);
  const averageConversion = totalVisitors === 0 ? 0 : (totalConversions / totalVisitors) * 100;
  const averageCpa = totalConversions === 0 ? 0 : totalCost / totalConversions;
  const totalRoi = totalCost === 0 ? 0 : ((totalRevenue - totalCost) / totalCost) * 100;

  totalRevenueEl.textContent = money(totalRevenue);
  totalCostEl.textContent = money(totalCost);
  avgConversionEl.textContent = percent(averageConversion);
  avgCpaEl.textContent = money(averageCpa.toFixed(2));
  heroRoiEl.textContent = percent(totalRoi);

  table.innerHTML = calculated
    .map((item, index) => {
      const roiClass = item.roi >= 0 ? "positive" : "negative";

      return `
        <tr>
          <td>${item.name}</td>
          <td>${item.visitors.toLocaleString()}</td>
          <td>${item.conversions.toLocaleString()}</td>
          <td>${money(item.cost)}</td>
          <td>${money(item.revenue)}</td>
          <td>${percent(item.conversionRate)}</td>
          <td>${money(item.cpa.toFixed(2))}</td>
          <td class="${roiClass}">${percent(item.roi)}</td>
          <td><button class="delete-btn" onclick="deleteCampaign(${index})">Delete</button></td>
        </tr>
      `;
    })
    .join("");

  renderChart(calculated);
  renderInsights(calculated);
}

function deleteCampaign(index) {
  campaigns.splice(index, 1);
  if (campaigns.length === 0) {
    campaigns = defaultCampaigns;
  }
  saveCampaigns();
  renderDashboard();
}

function exportCSV() {
  const calculated = campaigns.map(calculateCampaign);

  const rows = [
    ["Campaign", "Visitors", "Conversions", "Cost", "Revenue", "Conversion Rate", "CPA", "ROI"],
    ...calculated.map(item => [
      item.name,
      item.visitors,
      item.conversions,
      item.cost,
      item.revenue,
      percent(item.conversionRate),
      item.cpa.toFixed(2),
      percent(item.roi)
    ])
  ];

  const csvContent = rows.map(row => row.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "marketlens-campaign-report.csv";
  link.click();

  URL.revokeObjectURL(url);
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const campaign = {
    name: document.getElementById("name").value,
    visitors: Number(document.getElementById("visitors").value),
    conversions: Number(document.getElementById("conversions").value),
    cost: Number(document.getElementById("cost").value),
    revenue: Number(document.getElementById("revenue").value)
  };

  campaigns.push(campaign);
  saveCampaigns();
  renderDashboard();
  form.reset();
});

resetBtn.addEventListener("click", () => {
  campaigns = defaultCampaigns;
  saveCampaigns();
  renderDashboard();
});

exportBtn.addEventListener("click", exportCSV);

renderDashboard();
