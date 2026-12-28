"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HeroBannerProps {
  title: string;
  subtitle: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  discount?: string;
  position?: "left" | "right";
}

export function HeroBanner({
  title,
  subtitle,
  image,
  ctaText,
  ctaLink,
  discount,
  position = "left",
}: HeroBannerProps) {
  return (
    <div className="relative flex items-center overflow-hidden bg-muted rounded-2xl">
      <div
        className={cn(
          "absolute inset-0 w-full h-full object-cover",
          position === "left" ? "-left-1/2" : "-right-1/2"
        )}
      >
        <Image src={image} alt={title} className="object-cover w-full h-full" fill />
      </div>
      <div className="relative z-10 flex flex-col items-center justify-center px-6 py-12 text-center lg:px-20">
        {discount && (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-semibold mb-4 animate-bounce">
            {discount} OFF
          </span>
        )}
        <h2 className="font-serif text-4xl font-bold text-foreground lg:text-6xl leading-tight mb-4">
          {title}
        </h2>
        <p className="text-lg text-muted-foreground mb-8 max-w-md lg:max-w-lg">
          {subtitle}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 text-lg">
            <Link href={ctaLink}>{ctaText}</Link>
          </Button>
          <Button variant="outline" size="lg" asChild className="px-8 py-3 text-lg border-border/50 hover:border-primary">
            <Link href="/shop">Shop Collection</Link>
          </Button>
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-background/20 to-transparent" />
    </div>
  );
}

interface CategoryCardProps {
  name: string;
  image: string;
  productCount?: number;
}

export function CategoryCard({ name, image, productCount }: CategoryCardProps) {
  return (
    <Card className="group relative overflow-hidden cursor-pointer aspect-square">
      <Image
        src={image}
        alt={name}
        className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
        fill
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
        <div>
          <h3 className="font-serif text-xl font-bold text-white">{name}</h3>
          {productCount && (
            <p className="text-white/80 text-sm">{productCount} products</p>
          )}
        </div>
      </div>
    </Card>
  );
}

interface PromoCardProps {
  title: string;
  subtitle: string;
  image: string;
  link: string;
}

export function PromoCard({ title, subtitle, image, link }: PromoCardProps) {
  return (
    <Card className="group relative overflow-hidden cursor-pointer h-64">
      <Image
        src={image}
        alt={title}
        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
        fill
      />
      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center">
        <div className="text-center">
          <h3 className="font-serif text-2xl font-bold text-white">{title}</h3>
          <p className="text-white/90 text-sm mt-1">{subtitle}</p>
          <Link href={link} className="mt-4 inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
            Shop Now <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </Card>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card shadow-sm", className)}>
      {children}
    </div>
  );
}
