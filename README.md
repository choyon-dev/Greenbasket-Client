# GreenBasket

The shop and the dashboard of GreenBasket, a single-vendor online grocery store for Bangladesh. Customers browse aisles, ask a shopping assistant, order with cash on delivery or a card, and follow every step of their order. One store runs everything from a dashboard, with staff accounts for the team. Prices are in BDT (৳).

|                   |                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| Live website      | [greenbasket-client-ten.vercel.app](https://greenbasket-client-ten.vercel.app)                   |
| Server repository | [Greenbasket-server](https://github.com/choyon-dev/Greenbasket-server)                           |
| Project documents | [docs in the server repository](https://github.com/choyon-dev/Greenbasket-server/tree/main/docs) |

![The home page: one aisle at a time, in its own colour](docs/screenshots/home.png)

## Features

**Shop**

- Home page made of aisles. Each aisle has its own colour, a large word and product, slides by itself, and can be swiped on a phone. The sections below the aisles come from the dashboard, in its order.
- Shop with a category tree three levels deep. Each category has its own page at an address such as `/shop/rice-grains/rice`, with its colour, name, feature picture, headline, picks and longer text from the dashboard.
- Search, filters (category, price, stock, offers), sorting and server-side paging, all kept in the address.
- Product pages with a short and a formatted description, pictures, offers, stock, reviews from customers who received the product, and more from the same aisle.
- Cart for guests and customers. Prices, delivery and totals come from the server. A guest's cart moves into the account at sign-in.
- Checkout with saved delivery details, a coupon and a choice of cash on delivery or a card. A price change while the page is open asks to confirm the new total.
- Card payment through Stripe in test mode, with clear results: paid, waiting, failed, cancelled and refunded.
- Shopping assistant that knows the shop's delivery, payment, hours, pages and offers, answers in plain text, suggests real products that go straight into the cart, and links to the right page of the shop.
- In the customer account, the assistant also knows the customer's orders: it says where an order is, offers to buy an order again, plans the week from what the customer usually buys (with swaps for sold-out products), and drafts a review from the customer's own words. Every offer waits for the customer's tap.
- Customer account with orders, their status history, cancellation, receipts and the profile.
- Pages and a blog written in the dashboard.

**Dashboard**

- Overview with sales, the next order to handle, stock warnings and counts.
- Orders, products, categories and their pages, home page content, pages and posts, reviews, coupons, payments and refunds, customers.
- Staff accounts of four kinds, each with its own permissions, and an activity log.
- Store settings and integrations: the keys for Stripe, OpenRouter, Claude, Cloudinary and Brevo are entered and tested in the dashboard. Card payment and cash on delivery can each be switched on and off.
- Assistant page: whether Claude or OpenRouter answers, with the other as a fallback, its name, greeting, tone, language, notes and questions with answers, a box to try it, and a list of what customers asked for that the shop does not sell.

**Quality**

- Responsive from 320 px phones to wide screens, checked automatically for overflow and accessibility (axe) on every page in the browser tests.
- Reduced motion respected everywhere. Movement uses CSS and the Motion library.
- Security headers on Vercel, including a content security policy that allows scripts only from the site itself.

| Phone                                                        | Category page                                     | Dashboard                                                 |
| ------------------------------------------------------------ | ------------------------------------------------- | --------------------------------------------------------- |
| ![The home page on a phone](docs/screenshots/home-phone.png) | ![A category page](docs/screenshots/category.png) | ![The dashboard overview](docs/screenshots/dashboard.png) |

## Technology

React 19, Vite, TypeScript, React Router, TanStack Query, Tailwind CSS and DaisyUI, React Hook Form and Zod, and Motion. Tests use Vitest with Testing Library, and Playwright with axe in Chrome.

## Run it locally

You need Node.js 22.22 or newer. The client needs no configuration; in development, Vite forwards `/api` to the API on port 5000.

**To look around without any account:**

1. Clone this repository and the [server repository](https://github.com/choyon-dev/Greenbasket-server) next to each other, with the server in a folder named `server`:

   ```sh
   git clone https://github.com/choyon-dev/Greenbasket-Client.git client
   git clone https://github.com/choyon-dev/Greenbasket-server.git server
   ```

   A server elsewhere works too: set `GREENBASKET_SERVER_DIR` to its folder.

2. Run `npm install` in both folders.
3. Run `npm run demo` here. It opens a temporary shop with sample products, orders, reviews, pages and posts at `http://localhost:5175`. Its login page lists an account for each kind of access. It never touches a real database, and everything is gone when it stops.

**With your own API:** start the server with `npm run dev` (see its README), then run `npm run dev` here. The site opens at `http://localhost:5173`.

## Commands

| Command            | Purpose                                                            |
| ------------------ | ------------------------------------------------------------------ |
| `npm run dev`      | Start with automatic reload                                        |
| `npm run check`    | Format check, lint, types, tests and build. Run before each commit |
| `npm test`         | Unit and component tests                                           |
| `npm run build`    | Production build                                                   |
| `npm run demo`     | The temporary demo shop, with the API from the server repository   |
| `npm run test:e2e` | Browser tests in Chrome against a temporary shop                   |

## Demo access

| Account  | Email                                   | Password           | Can do                                             |
| -------- | --------------------------------------- | ------------------ | -------------------------------------------------- |
| Owner    | `owner.demo@greenbasket.example.com`    | `GreenOwner2026`   | The whole dashboard at `/admin`, settings included |
| Customer | `customer.demo@greenbasket.example.com` | `GreenShopper2026` | Shop, check out, follow orders, the account page   |

These accounts exist only for the evaluation. Sign in at the live site's Sign in page. Pay by card with the Stripe test card below, or choose cash on delivery.

To look around without them, run `npm run demo` as described above.

## Payment in test mode

Card payments use Stripe in test mode, so no money moves. Use the card number `4242 4242 4242 4242`, any future date and any three digits. Cash on delivery works without any payment account.

## Deployment

The client deploys to Vercel. [vercel.json](vercel.json) forwards `/api` to the server on Render, makes refresh work on nested routes and sends the security headers. The steps are in [deployment and submission](https://github.com/choyon-dev/Greenbasket-server/blob/main/docs/11-deployment-and-submission.md).

**Known limits of the free tiers:** the server sleeps when idle, so the first visit after a pause can take about a minute; the site shows a message while it wakes. Atlas, Cloudinary, Brevo and OpenRouter have quotas.
