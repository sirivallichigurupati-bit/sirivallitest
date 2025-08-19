import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Search,
  Filter,
  Plus,
  Minus,
  Trash2,
  BadgePercent,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";

// ---------------------------------------------
// Sample catalog (replace with real products)
// ---------------------------------------------
const CATALOG = [
  {
    id: "hoodie",
    name: "Usharama College Hoodie",
    price: 1299,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?q=80&w=1200&auto=format&fit=crop",
    description: "Soft fleece, front pouch, embroidered crest.",
    tags: ["unisex", "winter"],
    discountPct: 15,
  },
  {
    id: "tee",
    name: "URCET Classic T‑Shirt",
    price: 599,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1520975922284-9d56f1ad6cf4?q=80&w=1200&auto=format&fit=crop",
    description: "Breathable cotton with campus logo.",
    tags: ["summer", "cotton"],
  },
  {
    id: "notebook",
    name: "Lab Notebook (200 pages)",
    price: 199,
    category: "Stationery",
    image: "https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1200&auto=format&fit=crop",
    description: "Hardbound, grid + ruled, recycled paper.",
    tags: ["eco", "study"],
  },
  {
    id: "pen-set",
    name: "UR Premium Pen Set",
    price: 349,
    category: "Stationery",
    image: "https://images.unsplash.com/photo-1517976487492-576ea6b2936a?q=80&w=1200&auto=format&fit=crop",
    description: "Smooth 0.5mm gel, 5‑pack.",
    tags: ["exam", "smooth"],
  },
  {
    id: "lanyard",
    name: "ID Lanyard + Holder",
    price: 149,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=80&w=1200&auto=format&fit=crop",
    description: "Durable clip, breakaway safety.",
    tags: ["everyday"],
  },
  {
    id: "bottle",
    name: "Steel Water Bottle (750 ml)",
    price: 499,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1563376778-4b8a8a6a3c87?q=80&w=1200&auto=format&fit=crop",
    description: "Insulated, matte finish, leak‑proof.",
    tags: ["sports", "campus"],
    discountPct: 10,
  },
  {
    id: "handbook",
    name: "Student Handbook 2025",
    price: 299,
    category: "Books",
    image: "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?q=80&w=1200&auto=format&fit=crop",
    description: "Rules, clubs, maps, important contacts.",
    tags: ["new", "must‑have"],
  },
  {
    id: "hoodie2",
    name: "Dept. Hoodie – CSE",
    price: 1399,
    category: "Apparel",
    image: "https://images.unsplash.com/photo-1516826957135-700dedea698c?q=80&w=1200&auto=format&fit=crop",
    description: "CSE insignia, kangaroo pocket.",
    tags: ["dept", "warm"],
  },
];

const CATEGORIES = ["All", "Apparel", "Stationery", "Accessories", "Books"] as const;

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

// ---------------------------------------------
// Cart state helpers
// ---------------------------------------------
function useCart() {
  const [items, setItems] = useState<Record<string, number>>({});

  const add = (id: string, qty = 1) =>
    setItems((s) => ({ ...s, [id]: (s[id] || 0) + qty }));
  const remove = (id: string) =>
    setItems((s) => {
      const { [id]: _, ...rest } = s;
      return rest;
    });
  const setQty = (id: string, qty: number) =>
    setItems((s) => ({ ...s, [id]: Math.max(0, qty) }));

  const entries = useMemo(() =>
    Object.entries(items)
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => ({
        product: CATALOG.find((p) => p.id === id)!,
        qty,
        subtotal: (CATALOG.find((p) => p.id === id)!.price * qty),
      })), [items]);

  const subtotal = entries.reduce((a, c) => a + c.subtotal, 0);
  const discount = entries.reduce((a, c) => {
    const pct = c.product.discountPct || 0;
    return a + Math.round((c.product.price * pct) / 100) * c.qty;
  }, 0);
  const total = Math.max(0, subtotal - discount);

  return { items, add, remove, setQty, entries, subtotal, discount, total };
}

// ---------------------------------------------
// Main App
// ---------------------------------------------
export default function UsharamaStore() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [maxPrice, setMaxPrice] = useState(1500);
  const [onlyDiscounts, setOnlyDiscounts] = useState(false);
  const cart = useCart();

  const filtered = useMemo(() => {
    return CATALOG.filter((p) => {
      const matchQ = q.trim().length === 0 ||
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(q.toLowerCase()));
      const matchCat = category === "All" || p.category === category;
      const matchPrice = p.price <= maxPrice;
      const matchDiscount = !onlyDiscounts || !!p.discountPct;
      return matchQ && matchCat && matchPrice && matchDiscount;
    });
  }, [q, category, maxPrice, onlyDiscounts]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur bg-white/70 border-b">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-2xl bg-slate-900 text-white grid place-items-center font-bold">UR</div>
            <div>
              <h1 className="text-xl font-semibold leading-5">Usharama Store</h1>
              <p className="text-xs text-muted-foreground leading-4">Campus merchandise & essentials</p>
            </div>
          </div>

          <div className="flex-1" />

          <div className="hidden md:flex items-center gap-2 w-[40ch]">
            <Search className="size-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search hoodies, notebooks, bottles…"
              className="h-9"
            />
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="default" className="gap-2">
                <ShoppingCart className="size-4" />
                Cart
                <Badge variant="secondary" className="ml-1 rounded-full">
                  {cart.entries.reduce((a, c) => a + c.qty, 0)}
                </Badge>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="sm:max-w-md">
              <SheetHeader>
                <SheetTitle>Your Cart</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-4">
                {cart.entries.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Your cart is empty.</p>
                ) : (
                  <div className="space-y-3">
                    {cart.entries.map(({ product, qty, subtotal }) => (
                      <Card key={product.id}>
                        <CardContent className="p-3 flex gap-3">
                          <img src={product.image} alt={product.name} className="h-16 w-16 rounded-xl object-cover" />
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium leading-5">{product.name}</p>
                                <p className="text-xs text-muted-foreground">{product.category}</p>
                              </div>
                              <Button variant="ghost" size="icon" onClick={() => cart.remove(product.id)}>
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                            <div className="mt-2 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Button size="icon" variant="outline" onClick={() => cart.setQty(product.id, Math.max(0, qty - 1))}>
                                  <Minus className="size-4" />
                                </Button>
                                <span>{qty}</span>
                                <Button size="icon" onClick={() => cart.add(product.id)}>
                                  <Plus className="size-4" />
                                </Button>
                              </div>
                              <span className="font-semibold">{formatINR(subtotal)}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    <Separator />
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(cart.subtotal)}</span></div>
                      <div className="flex justify-between items-center">
                        <span className="flex items-center gap-1">Discounts <BadgePercent className="size-4" /></span>
                        <span>-{formatINR(cart.discount)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between text-base font-semibold"><span>Total</span><span>{formatINR(cart.total)}</span></div>
                    </div>
                    <Button className="w-full">Proceed to Checkout</Button>
                    <p className="text-[11px] text-muted-foreground">Checkout is a demo. Connect your payment gateway (Razorpay/Stripe) in production.</p>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Filters */}
      <div className="mx-auto max-w-7xl px-4 pt-6">
        <Card>
          <CardContent className="py-4">
            <div className="grid md:grid-cols-4 gap-3 items-center">
              <div className="flex items-center gap-2 md:hidden">
                <Search className="size-4 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search products"
                  className="h-9"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Filter className="size-4 text-muted-foreground" />
                {CATEGORIES.map((c) => (
                  <Button
                    key={c}
                    size="sm"
                    variant={category === c ? "default" : "outline"}
                    className="rounded-full"
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </Button>
                ))}
              </div>

              <div className="px-1">
                <p className="text-xs text-muted-foreground">Max price: {formatINR(maxPrice)}</p>
                <Slider
                  value={[maxPrice]}
                  min={100}
                  max={2000}
                  step={50}
                  onValueChange={(v) => setMaxPrice(v[0])}
                />
              </div>

              <div className="flex items-center gap-2">
                <input id="discounts" type="checkbox" className="size-4" checked={onlyDiscounts} onChange={(e) => setOnlyDiscounts(e.target.checked)} />
                <label htmlFor="discounts" className="text-sm">Only discounted items</label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Product grid */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((p) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="overflow-hidden group">
                  <div className="relative">
                    <img src={p.image} alt={p.name} className="h-48 w-full object-cover" />
                    {p.discountPct && (
                      <Badge className="absolute top-3 left-3">-{p.discountPct}%</Badge>
                    )}
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base leading-6">{p.name}</CardTitle>
                    <p className="text-xs text-muted-foreground -mt-1">{p.category}</p>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">{p.description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="font-semibold text-lg">{formatINR(p.price)}</div>
                      <Button onClick={() => cart.add(p.id)} className="gap-2">
                        <Plus className="size-4" /> Add to cart
                      </Button>
                    </div>
                    <div className="mt-2 flex gap-2 flex-wrap">
                      {p.tags.map((t) => (
                        <Badge key={t} variant="secondary" className="rounded-full">{t}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center text-sm text-muted-foreground">
            No products found. Try a different search or filter.
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto max-w-7xl px-4 py-8 text-sm text-muted-foreground flex flex-col md:flex-row gap-2 md:items-center justify-between">
          <p>© {new Date().getFullYear()} Usharama Campus Store</p>
          <p>
            Built with ❤. Replace demo images & prices. Hook up payments & inventory via your backend (Razorpay/Stripe + Supabase/Firebase/MySQL).
          </p>
        </div>
      </footer>
    </div>
  );
}
