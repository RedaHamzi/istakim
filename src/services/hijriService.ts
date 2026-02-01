export const getHijriDate = async (): Promise<string | null> => {
    try {
        if (!navigator.onLine) return null;

        const date = new Date();
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        const formattedDate = `${day}-${month}-${year}`;

        const response = await fetch(`https://api.aladhan.com/v1/gregorianToHijri?date=${formattedDate}`);
        if (!response.ok) {
            throw new Error('Failed to fetch Hijri date');
        }
        const data = await response.json();
        if (data && data.data && data.data.hijri) {
            const hijri = data.data.hijri;
            return `${hijri.day} ${hijri.month.ar} ${hijri.year}`;
        }
        return null;
    } catch (error) {
        console.error('Error fetching Hijri date:', error);
        return null;
    }
};
