import { NumberObj } from "@degreesign/utils";
import { CountryCode } from "./country";

/** IPs list */
interface IPList {
    /**  ip pro list + counter */
    p: NumberObj,
    /**  ip cloud white list + counter */
    w: NumberObj,
    /**  ip black list */
    b: string[],
    /**  ip general list + counter */
    l: NumberObj,
}

/** IP Country Range */
interface IPCountryRange {
    start_ip_num: string;
    end_ip_num: string;
    country: string;
}

/** Start IP Num, End IP Num, Country Code, [3758092288,3758093311,"HK"] */
type IPRange = [number, number, CountryCode];

interface IPData {
    /** IPs list */
    ipList: IPList;
    /** IP range */
    ipRange: IPRange[];
}

interface IPConfig {
    /** default is 24 hours */
    ipRangeRefreshInterval?: number;
    /** default is 5 mins */
    ipLimitResetInterval?: number;
}

/** IP Rate limits */
interface RateLimits {
    /** general visitor (default 100) */
    generalAccess: number;
    /** white list (default 500) */
    whiteListed: number;
    /** paid list (default 3000) */
    priorityAccess: number;
}

/** Trusted list input */
interface IPTrustInput {
    /** Counter map */
    counters: NumberObj;
    /** IP or chain */
    ips: string;
}

export {
    IPList,
    IPCountryRange,
    IPRange,
    IPData,
    IPConfig,
    RateLimits,
    IPTrustInput,
}