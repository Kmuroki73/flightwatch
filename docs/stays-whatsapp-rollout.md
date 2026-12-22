# Stay requests and WhatsApp rollout

## Available in this change

- Signed-in guests can request a nightly-priced SongaHomes listing for 1–90 nights. The estimate uses the displayed nightly rate and excludes fees. Hosts can review dates, guest count and the estimated total in Host Studio, and change the request status. The calendar shows requested nights.
- Private host and guest chat remains available through the existing SongaHomes inbox.
- The WhatsApp webhook supports STAYS [town], MY STAYS, MY FLIGHTS and TRACK [flight number]. Account summaries require the existing linked Songa account. TRACK opens the web search. Saved flight status is the last stored status, not a new provider lookup.
- Live flight lookup in the bot is disabled unless Songa has commercial flight-data rights and the commercial-data feature is enabled.

## Launch dependencies

The WhatsApp function must be deployed and connected to the existing Twilio WhatsApp sender. A WhatsApp Business sender and the provider's approved templates are needed for proactive notifications outside the customer-service window. Collect explicit notification consent and support STOP. Delivery charges depend on the provider and destination. This change does not send messages to customers or activate a sender.

Automatic background flight monitoring still needs a commercially licensed data plan, scheduled processing or provider alerts, and delivery integration with the current flight watch records. Personal AeroAPI is unsuitable for business use. See https://www.flightaware.com/commercial/aeroapi/ . AeroDataBox offers limited evaluation options, with coverage and licensing varying by plan. See https://aerodatabox.com/pricing/ .

## Booking roadmap

Requests and estimates do not block inventory, collect money, confirm a reservation or calculate host payouts. To launch confirmed bookings, add a reservation ledger with atomic overlap checks, per-property availability and price rules, cancellation and refund terms, payment processing, payout reconciliation and receipts. Display gross, fees, refunds and net amounts separately. Sync calendar feeds where hosts choose to share them. Calendar feeds can lag and do not synchronize prices, messages or payments.

An independent Songa marketplace does not require Airbnb API access. Full Airbnb connectivity requires an approved integration or an eligible channel manager. See https://www.airbnb.com/software-partners and https://www.airbnb.com/help/article/99 for the available partner and calendar options. External property directory entries should keep their existing direct enquiry links until the operator agrees to marketplace bookings.
