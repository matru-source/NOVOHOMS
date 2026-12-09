"use client";

import type {
  CategoryDetails,
  CommercialDetails,
  InvestmentDetails,
  LandDetails,
  ResidentialDetails,
} from "@/lib/opportunity-store";

interface Props {
  category: string;
  details: CategoryDetails;
  onChange: (next: CategoryDetails) => void;
}

export function OpportunityCategoryFields({ category, details, onChange }: Props) {
  const res = details.residential || {};
  const com = details.commercial || {};
  const land = details.land || {};
  const inv = details.investment || {};

  const setRes = (patch: Partial<ResidentialDetails>) =>
    onChange({ ...details, residential: { ...res, ...patch } });
  const setCom = (patch: Partial<CommercialDetails>) =>
    onChange({ ...details, commercial: { ...com, ...patch } });
  const setLand = (patch: Partial<LandDetails>) =>
    onChange({ ...details, land: { ...land, ...patch } });
  const setInv = (patch: Partial<InvestmentDetails>) =>
    onChange({ ...details, investment: { ...inv, ...patch } });

  if (category === "Residential") {
    return (
      <section>
        <h3>Residential specifications</h3>
        <div className="admin-form-grid">
          <label>
            Configuration
            <input
              value={res.configuration || ""}
              onChange={(e) => setRes({ configuration: e.target.value })}
              placeholder="e.g. 3.5 & 4.5 BHK Residences"
            />
          </label>
          <label>
            Bedrooms
            <input
              value={res.bedrooms || ""}
              onChange={(e) => setRes({ bedrooms: e.target.value })}
              placeholder="e.g. 3 / 4"
            />
          </label>
          <label>
            Bathrooms
            <input
              value={res.bathrooms || ""}
              onChange={(e) => setRes({ bathrooms: e.target.value })}
              placeholder="e.g. 3 / 4"
            />
          </label>
          <label>
            Super Built-up Area
            <input
              value={res.superBuiltUpArea || ""}
              onChange={(e) => setRes({ superBuiltUpArea: e.target.value })}
              placeholder="e.g. 2,450 – 3,200 sq. ft."
            />
          </label>
          <label>
            Built-up Area
            <input
              value={res.builtUpArea || ""}
              onChange={(e) => setRes({ builtUpArea: e.target.value })}
              placeholder="e.g. 2,050 sq. ft."
            />
          </label>
          <label>
            Carpet Area
            <input
              value={res.carpetArea || ""}
              onChange={(e) => setRes({ carpetArea: e.target.value })}
              placeholder="e.g. 1,680 sq. ft."
            />
          </label>
          <label>
            Furnishing
            <select
              value={res.furnishing || ""}
              onChange={(e) => setRes({ furnishing: e.target.value })}
            >
              <option value="">Select furnishing</option>
              <option value="Unfurnished">Unfurnished</option>
              <option value="Semi-furnished">Semi-furnished</option>
              <option value="Fully furnished">Fully furnished</option>
            </select>
          </label>
          <label>
            Construction Status
            <input
              value={res.constructionStatus || ""}
              onChange={(e) => setRes({ constructionStatus: e.target.value })}
              placeholder="e.g. Ready to Move / Under Construction"
            />
          </label>
          <label>
            Possession Timeline
            <input
              value={res.possession || ""}
              onChange={(e) => setRes({ possession: e.target.value })}
              placeholder="e.g. Dec 2027 / Immediate"
            />
          </label>
          <label>
            Floor
            <input
              value={res.floor || ""}
              onChange={(e) => setRes({ floor: e.target.value })}
              placeholder="e.g. 7th Floor"
            />
          </label>
          <label>
            Total Floors
            <input
              value={res.totalFloors || ""}
              onChange={(e) => setRes({ totalFloors: e.target.value })}
              placeholder="e.g. 18"
            />
          </label>
          <label>
            Parking
            <input
              value={res.parking || ""}
              onChange={(e) => setRes({ parking: e.target.value })}
              placeholder="e.g. 2 Covered Car Parks"
            />
          </label>
          <label>
            RERA Registration
            <input
              value={res.reraRegistration || ""}
              onChange={(e) => setRes({ reraRegistration: e.target.value })}
              placeholder="e.g. RP/19/2025/00123"
            />
          </label>
        </div>
        <label>
          Amenities
          <textarea
            rows={2}
            value={res.amenities || ""}
            onChange={(e) => setRes({ amenities: e.target.value })}
            placeholder="Clubhouse, swimming pool, landscaped gardens, EV charging…"
          />
        </label>
      </section>
    );
  }

  if (category === "Commercial") {
    return (
      <section>
        <h3>Commercial specifications</h3>
        <div className="admin-form-grid">
          <label>
            Commercial Property Type
            <select
              value={com.propertyType || ""}
              onChange={(e) => setCom({ propertyType: e.target.value })}
            >
              <option value="">Select type</option>
              <option value="Office">Office</option>
              <option value="Retail">Retail</option>
              <option value="Showroom">Showroom</option>
              <option value="Commercial Building">Commercial Building</option>
              <option value="Warehouse">Warehouse</option>
              <option value="Hospitality">Hospitality</option>
            </select>
          </label>
          <label>
            Transaction Type
            <select
              value={com.transactionType || ""}
              onChange={(e) => setCom({ transactionType: e.target.value })}
            >
              <option value="">Select transaction</option>
              <option value="Sale">Sale</option>
              <option value="Lease">Lease</option>
              <option value="Rent">Rent</option>
              <option value="Sale / Lease">Sale / Lease</option>
            </select>
          </label>
          <label>
            Property Size (sq. ft.)
            <input
              value={com.propertySizeSqft || ""}
              onChange={(e) => setCom({ propertySizeSqft: e.target.value })}
              placeholder="e.g. 4,500 sq. ft."
            />
          </label>
          <label>
            Area Measurement
            <select
              value={com.areaMeasurement || ""}
              onChange={(e) => setCom({ areaMeasurement: e.target.value })}
            >
              <option value="">Select measurement</option>
              <option value="Carpet">Carpet Area</option>
              <option value="Built-up">Built-up Area</option>
              <option value="Super Built-up">Super Built-up Area</option>
            </select>
          </label>
          <label>
            Asking Price
            <input
              value={com.askingPrice || ""}
              onChange={(e) => setCom({ askingPrice: e.target.value })}
              placeholder="e.g. ₹ 4.2 Cr"
            />
          </label>
          <label>
            Monthly Rent (if Lease / Rent)
            <input
              value={com.monthlyRent || ""}
              onChange={(e) => setCom({ monthlyRent: e.target.value })}
              placeholder="e.g. ₹ 2.8 Lakh / month"
            />
          </label>
          <label>
            Floor Number
            <input
              value={com.floor || ""}
              onChange={(e) => setCom({ floor: e.target.value })}
              placeholder="e.g. Ground / 4th"
            />
          </label>
          <label>
            Total Floors
            <input
              value={com.totalFloors || ""}
              onChange={(e) => setCom({ totalFloors: e.target.value })}
              placeholder="e.g. 10"
            />
          </label>
          <label>
            Furnishing Status
            <select
              value={com.furnishingStatus || ""}
              onChange={(e) => setCom({ furnishingStatus: e.target.value })}
            >
              <option value="">Select furnishing</option>
              <option value="Bare shell">Bare shell</option>
              <option value="Warm shell">Warm shell</option>
              <option value="Furnished">Furnished</option>
            </select>
          </label>
          <label>
            Possession Status
            <select
              value={com.possessionStatus || ""}
              onChange={(e) => setCom({ possessionStatus: e.target.value })}
            >
              <option value="">Select possession</option>
              <option value="Ready">Ready</option>
              <option value="Under construction">Under construction</option>
            </select>
          </label>
          <label>
            Parking
            <input
              value={com.parking || ""}
              onChange={(e) => setCom({ parking: e.target.value })}
              placeholder="e.g. 6 Reserved Slots + Visitor Parking"
            />
          </label>
          <label>
            Suitable Use
            <input
              value={com.suitableUse || ""}
              onChange={(e) => setCom({ suitableUse: e.target.value })}
              placeholder="e.g. Corporate HQ, Bank, Flagship Retail"
            />
          </label>
        </div>
        <label>
          Lease Terms
          <input
            value={com.leaseTerms || ""}
            onChange={(e) => setCom({ leaseTerms: e.target.value })}
            placeholder="e.g. 5+4 years lock-in, 15% escalation every 3 years"
          />
        </label>
        <label>
          Regulatory / Compliance Details
          <input
            value={com.regulatoryDetails || ""}
            onChange={(e) => setCom({ regulatoryDetails: e.target.value })}
            placeholder="Fire NOC, OC status, RERA / commercial zoning details"
          />
        </label>
      </section>
    );
  }

  if (category === "Land & plots") {
    return (
      <section>
        <h3>Land &amp; Plots specifications</h3>
        <div className="admin-form-grid">
          <label>
            Land Type
            <input
              value={land.landType || ""}
              onChange={(e) => setLand({ landType: e.target.value })}
              placeholder="e.g. Residential Plot / Commercial Parcel / Farmhouse"
            />
          </label>
          <label>
            Transaction Type
            <select
              value={land.transactionType || ""}
              onChange={(e) => setLand({ transactionType: e.target.value })}
            >
              <option value="">Select transaction</option>
              <option value="Outright Sale">Outright Sale</option>
              <option value="Joint Venture">Joint Venture</option>
              <option value="Long-term Lease">Long-term Lease</option>
            </select>
          </label>
          <label>
            Total Land Area
            <input
              value={land.totalLandArea || ""}
              onChange={(e) => setLand({ totalLandArea: e.target.value })}
              placeholder="e.g. 2,400 / 1.5"
            />
          </label>
          <label>
            Area Unit
            <select
              value={land.areaUnit || ""}
              onChange={(e) => setLand({ areaUnit: e.target.value })}
            >
              <option value="">Select unit</option>
              <option value="Sq. Ft.">Sq. Ft.</option>
              <option value="Sq. Yds.">Sq. Yds.</option>
              <option value="Decimal">Decimal</option>
              <option value="Acres">Acres</option>
              <option value="Guntha">Guntha</option>
            </select>
          </label>
          <label>
            Asking Price
            <input
              value={land.askingPrice || ""}
              onChange={(e) => setLand({ askingPrice: e.target.value })}
              placeholder="e.g. ₹ 1.8 Cr / Price on Request"
            />
          </label>
          <label>
            Land Use / Zoning
            <input
              value={land.landUse || ""}
              onChange={(e) => setLand({ landUse: e.target.value })}
              placeholder="e.g. Gharabari / Residential / Mixed-Use"
            />
          </label>
          <label>
            Plot Dimensions
            <input
              value={land.plotDimensions || ""}
              onChange={(e) => setLand({ plotDimensions: e.target.value })}
              placeholder="e.g. 40 ft × 60 ft (Corner Plot)"
            />
          </label>
          <label>
            Road Access
            <input
              value={land.roadAccess || ""}
              onChange={(e) => setLand({ roadAccess: e.target.value })}
              placeholder="e.g. 40 ft Blacktop Road"
            />
          </label>
          <label>
            Site Visit Available
            <select
              value={land.siteVisitAvailable === false ? "no" : "yes"}
              onChange={(e) => setLand({ siteVisitAvailable: e.target.value === "yes" })}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
        </div>
        <label>
          Approvals &amp; Public Due-Diligence Summary
          <textarea
            rows={2}
            value={land.approvals || ""}
            onChange={(e) => setLand({ approvals: e.target.value })}
            placeholder="BDA/ORERA approval status, conversion status, mutation…"
          />
        </label>
      </section>
    );
  }

  // Investment
  return (
    <section>
      <h3>Investment specifications</h3>
      <div className="admin-form-grid">
        <label>
          Investment Type
          <input
            value={inv.investmentType || ""}
            onChange={(e) => setInv({ investmentType: e.target.value })}
            placeholder="e.g. Pre-leased Asset / Growth Land / Yield Commercial"
          />
        </label>
        <label>
          Asset Type
          <input
            value={inv.assetType || ""}
            onChange={(e) => setInv({ assetType: e.target.value })}
            placeholder="e.g. Grade-A Office / High-Street Retail"
          />
        </label>
        <label>
          Asking Price
          <input
            value={inv.askingPrice || ""}
            onChange={(e) => setInv({ askingPrice: e.target.value })}
            placeholder="e.g. ₹ 6.5 Cr"
          />
        </label>
        <label>
          Property Size
          <input
            value={inv.propertySize || ""}
            onChange={(e) => setInv({ propertySize: e.target.value })}
            placeholder="e.g. 6,200 sq. ft."
          />
        </label>
        <label>
          Occupancy Status
          <input
            value={inv.occupancy || ""}
            onChange={(e) => setInv({ occupancy: e.target.value })}
            placeholder="e.g. 100% Leased to National Bank"
          />
        </label>
        <label>
          Rental Income
          <input
            value={inv.rentalIncome || ""}
            onChange={(e) => setInv({ rentalIncome: e.target.value })}
            placeholder="e.g. ₹ 3.9 Lakh / month"
          />
        </label>
        <label>
          Yield Calculation Basis
          <input
            value={inv.yieldBasis || ""}
            onChange={(e) => setInv({ yieldBasis: e.target.value })}
            placeholder="e.g. ~7.2% gross annual yield on current rent"
          />
        </label>
        <label>
          Lease Details
          <input
            value={inv.leaseDetails || ""}
            onChange={(e) => setInv({ leaseDetails: e.target.value })}
            placeholder="e.g. 9-year lease, 5-year lock-in"
          />
        </label>
      </div>
      <label>
        Investment Rationale
        <textarea
          rows={3}
          value={inv.investmentRationale || ""}
          onChange={(e) => setInv({ investmentRationale: e.target.value })}
          placeholder="Why this asset offers compelling risk-adjusted value…"
        />
      </label>
      <label>
        Key Risks &amp; Considerations
        <textarea
          rows={2}
          value={inv.risks || ""}
          onChange={(e) => setInv({ risks: e.target.value })}
          placeholder="Tenant concentration, market liquidity, regulatory dependencies…"
        />
      </label>
    </section>
  );
}
