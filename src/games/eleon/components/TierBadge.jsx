import { TIER_OF, TIER_COLOR } from "../data/rating.js";

export default function TierBadge({ t, id }) {
    const tier = TIER_OF[id];
    return <span className="el-badge" style={{ background: TIER_COLOR[tier] }}>{t("tier")} {tier}</span>;
}