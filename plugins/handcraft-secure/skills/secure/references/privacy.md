# GDPR (AVG) in code

Practical rules, not legal advice.

- Collect only what the purpose needs. Say why in the privacy statement.
- A retention period per kind of data, and code that really deletes.
- A person can get, correct and delete their data: build export and delete.
- Encrypt in transit; encrypt sensitive data at rest. Few people have access, and access is logged.
- No personal data in URLs, logs or analytics. No real customer data in test.
- Outside parties that process data need a processing agreement; know where the data is stored.
- Non-essential cookies and trackers only after consent.
- Health, BSN, biometrics and children have stricter rules: stop and tell the user.
- A data breach: record it. Notify the supervisory authority (in the Netherlands the Autoriteit Persoonsgegevens) within 72 hours unless a risk for people is unlikely, and tell the people when the risk is high. Handling for a client? Tell that client at once.

Source: https://www.edpb.europa.eu/sme-data-protection-guide/data-breaches_en
