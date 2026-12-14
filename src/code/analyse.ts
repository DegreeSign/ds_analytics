import { ipArray, ipNumber, ipValid, seoDt } from "@degreesign/utils";
import { IPRange } from "../types/ip";
import {
    CountryCode,
    countriesCodes,
    unknownCountryCode,
} from "./constants";

const
    /** Highest IPv4 number */
    ipNumberMax = 0xFFFFFFFF,
    /** Parsed range limit */
    ipRangesMax = 1e6,
    /** Known country codes */
    ipCountryCodes = new Set<string>(Object.keys(countriesCodes)),
    /** Valid IP range */
    validIPRange = ({ startNum, endNum, country }: { startNum: number, endNum: number, country: CountryCode }) => {
        if (!Number.isSafeInteger(startNum) || !Number.isSafeInteger(endNum)) return false;
        if (startNum < 0 || startNum > endNum || endNum > ipNumberMax) return false;
        return ipCountryCodes.has(country);
    },
    /** ranges already sorted by startNum (for binary search) */
    ipRangesSorted = new WeakSet<IPRange[]>(),
    /** sorted by startNum for ipRangeIndex */
    ipRangeSort = (ipRange: IPRange[]) => {
        let writeIndex = 0;
        for (
            let readIndex = 0;
            readIndex < ipRange.length && readIndex < ipRangesMax;
            readIndex++
        ) {
            if (writeIndex >= ipRangesMax) break;
            const range = ipRange[readIndex];
            if (!Array.isArray(range)) continue;
            if (!validIPRange({ startNum: range[0], endNum: range[1], country: range[2] })) continue;
            ipRange[writeIndex++] = range;
        };
        ipRange.length = writeIndex;
        ipRange.sort(([startNumA], [startNumB]) => startNumA - startNumB);
        ipRangesSorted.add(ipRange);
        return ipRange
    },
    /** greatest startNum <= num, or -1 */
    ipRangeIndex = (ipRange: IPRange[], num: number) => {
        let
            low = 0,
            high = ipRange.length - 1,
            found = -1;
        while (low <= high) {
            const middle = (low + high) >> 1;
            if (ipRange[middle]?.[0] <= num) { found = middle; low = middle + 1; }
            else high = middle - 1;
        };
        return found
    },
    ipCountryCode = ({
        code,
        ips,
        ipRange,
    }: {
        code?: CountryCode,
        ips: string,
        ipRange: IPRange[],
    }): CountryCode => {
        try {
            const ipSelected = ipArray(ips).find(ip => !ip.includes(`:`) && ipValid(ip));
            if (ipSelected) {
                const num = ipNumber(ipSelected);
                if (Number.isFinite(num)) {
                    const
                        sortedRange = ipRangesSorted.has(ipRange) ? ipRange : ipRangeSort(ipRange),
                        [, endNum, countryCode] = sortedRange[ipRangeIndex(sortedRange, num)] || [];
                    if (num <= endNum) code = countryCode;
                };
            };
        } catch (e) {
            console.log(seoDt(), `ipCountryCode failed`, e);
        };
        return code && Object.hasOwn(countriesCodes, code) ? code : unknownCountryCode
    };

export {
    ipArray,
    ipNumber as ipNumericalValue,
    ipValid as validIP,
    ipRangesMax,
    validIPRange,
    ipRangeSort,
    ipRangeIndex,
    ipCountryCode,
}