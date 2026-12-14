import { ipArray, ipNumber, ipValid } from "@degreesign/utils";
import { IPRange } from "../types/ip";
import { CountryCode } from "./constants";
declare const 
/** Parsed range limit */
ipRangesMax = 1000000, 
/** Valid IP range */
validIPRange: ({ startNum, endNum, country }: {
    startNum: number;
    endNum: number;
    country: CountryCode;
}) => boolean, 
/** sorted by startNum for ipRangeIndex */
ipRangeSort: (ipRange: IPRange[]) => IPRange[], 
/** greatest startNum <= num, or -1 */
ipRangeIndex: (ipRange: IPRange[], num: number) => number, ipCountryCode: ({ code, ips, ipRange, }: {
    code?: CountryCode;
    ips: string;
    ipRange: IPRange[];
}) => CountryCode;
export { ipArray, ipNumber as ipNumericalValue, ipValid as validIP, ipRangesMax, validIPRange, ipRangeSort, ipRangeIndex, ipCountryCode, };
