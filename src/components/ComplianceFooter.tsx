export const ComplianceFooter = ({ className = "" }: { className?: string }) => (
  <p
    className={`mt-2 text-muted-foreground/70 leading-snug select-none ${className}`}
    style={{ fontSize: "10px" }}
  >
    Signal connectivity provided by SGNL. This platform does not provide investment advice or
    endorse specific fund products.
  </p>
);

export default ComplianceFooter;
