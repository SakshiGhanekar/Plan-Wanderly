import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Share2, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion } from "framer-motion";
import jsPDF from "jspdf";
import { toast } from "sonner";

interface ItinerarySectionProps {
  itinerary: string;
}

const ItinerarySection: React.FC<ItinerarySectionProps> = ({ itinerary }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const downloadAsPDF = () => {
    setIsDownloading(true);
    const doc = new jsPDF();
    const marginLeft = 15;
    const marginTop = 20;
    const maxWidth = 180;
    const pageHeight = doc.internal.pageSize.height;
    let y = marginTop;

    const formattedText = itinerary
      .replace(/##\s*/g, "")
      .replace(/\*/g, "")
      .split("\n")
      .filter((line) => line.trim());

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Your Travel Itinerary", marginLeft, y);
    y += 10;

    doc.setFont("times", "normal");
    doc.setFontSize(12);

    formattedText.forEach((line) => {
      const splitLine = doc.splitTextToSize(line, maxWidth);

      if (y + splitLine.length * 7 > pageHeight - 20) {
        doc.addPage();
        y = marginTop;
      }

      doc.text(splitLine, marginLeft, y);
      y += splitLine.length * 7;
    });

    const date = new Date().toISOString().split("T")[0];
    doc.save(`travel-itinerary-${date}.pdf`);
    setIsDownloading(false);
    toast.success("Itinerary downloaded successfully!");
  };

  const shareItinerary = async () => {
    setIsSharing(true);
    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Itinerary",
          text: itinerary,
          url: window.location.href,
        });
        toast.success("Itinerary shared successfully!");
      } catch (error) {
        toast.error("Sharing failed.");
      }
    } else {
      toast.info("Sharing is not supported on this device.");
    }
    setIsSharing(false);
  };

  const parsedItinerary = itinerary
    .replace(/##\s*/g, "")
    .replace(/\*/g, "")
    .split("\n")
    .filter((segment) => segment.trim())
    .reduce((acc, segment) => {
      const isDayHeading = /^Day\s\d+:/.test(segment.trim());
      if (isDayHeading) {
        acc.push({ day: segment.trim(), activities: [] });
      } else if (acc.length > 0) {
        acc[acc.length - 1].activities.push(segment.trim());
      }
      return acc;
    }, [] as { day: string; activities: string[] }[]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-8 max-w-4xl mx-auto"
    >
      <Card className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-100">
        <CardHeader className="flex flex-col sm:flex-row justify-between items-center border-b border-gray-200 pb-4">
          <CardTitle className="text-2xl font-bold text-gray-800 mb-4 sm:mb-0">
            Your Itinerary
          </CardTitle>
          <div className="flex gap-2">
            <Button
              onClick={downloadAsPDF}
              disabled={isDownloading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 transition-colors duration-200"
            >
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isDownloading ? "Downloading..." : "Download"}
            </Button>
            {/* <Button
              onClick={shareItinerary}
              disabled={isSharing}
              variant="outline"
              className="flex items-center gap-2 border-gray-300 hover:bg-gray-50 transition-colors duration-200"
            >
              {isSharing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
              {isSharing ? "Sharing..." : "Share"}
            </Button> */}
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <Accordion type="single" collapsible className="w-full font-[Montserrat]">
            {parsedItinerary.map((day, index) => (
              <AccordionItem key={index} value={`day-${index}`}>
                <AccordionTrigger className="text-lg font-semibold text-blue-700 hover:text-blue-800 transition-colors duration-200">
                  {day.day}
                </AccordionTrigger>
                <AccordionContent className="overflow-y-auto max-h-60 custom-scrollbar font-[Montserrat]">
                  <ul className="list-disc pl-6 space-y-2 font-[Montserrat]">
                    {day.activities.map((activity, actIndex) => (
                      <li key={actIndex} className="text-gray-700">
                        {activity}
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Custom Scrollbar Styling */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </motion.div>
  );
};

export default ItinerarySection;