/* ============================================================
   A/B Test Showcase — data
   ------------------------------------------------------------
   Add one object per test. Replace the sample entries below.
   Image paths are relative to index.html.
   Optional fields: client, date, status, description.
   ============================================================ */

/* Set to true to show the Live / Won / Lost badges on the cards. */
const SHOW_STATUS_BADGES = false;

const TESTS = [
  {
    name: "Test: 15.02 - Steps to Complete Purchase",
    client: "",
    date: "",
    status: "Live",
    description: "Added a progress bar to the checkout flow to show users how many steps are left.",
    images: {
      control: "assets/Stepscheckout.png",
      variation: "assets/Stepscheckouttreatment.png",
      figma: "assets/stepscheckoutfigma.png"
    }
  },
  {
    name: "CRO: MOL 14.01 Paid Landing | GDP/GDPA Page Redesign",
    client: "",
    date: "",
    status: "Won",
    description: " Redesign of the GDP/GDPA landing page to improve user experience and increase conversions.",
    images: {
      control: "assets/MolPageRedesigncontrol.png",
      variation: "assets/MolPageRedesignvariation.png",
      figma: "assets/MOLPageRedesig.png"
    }
  },
  {
    name: "DM|Offer page|AB007 - Post-Purchase Offer",
    client: "",
    date: "",
    status: "Lost",
    description: " A post-purchase offer that is shown to users after they complete a purchase.",
    images: {
      control: "assets/dublinmathas_postpurchaseoffer.png",
      variation: "assets/dublinmathas_postpurchaseoffertreatment.png",
      figma: "assets/dublinmaths_postpurchaseofferfigma.png"
    }
  }
];
