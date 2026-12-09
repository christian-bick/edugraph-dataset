/** A nonnegative decimal with its written precision intact, including trailing zeros. */
export type ReportingDecimal = Readonly<{coefficient: number; places: 0 | 1 | 2 | 3}>;

/**
 * The reading lies strictly between its two adjacent candidates at the uncertainty's
 * decimal place. The closest is the report. The finer candidate adds an unsupported
 * trailing digit to one adjacent value; the coarser candidate loses a supported place.
 */
export type MeasurementReportingLimitProblem = Readonly<{
    kind: 'measurement-reporting-limit';
    unit: 'kg' | '°C';
    reading: ReportingDecimal;
    uncertainty: ReportingDecimal;
    report: ReportingDecimal;
    candidates: Readonly<{
        lower: ReportingDecimal;
        upper: ReportingDecimal;
        finer: ReportingDecimal;
        coarser: ReportingDecimal;
    }>;
}>;
