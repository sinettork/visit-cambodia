// Only hide the exact stock paragraphs from the original catalogue import.
// Edited content takes precedence. Keep the database records intact.
export function guideCopy(name: string, province: string, summary: string) {
  const boilerplate = new Set([
    summary,
    summary + " It adds useful context to a wider trip through " + province + ".",
    summary + " តំបន់នេះសមស្របសម្រាប់អ្នកចង់ស្គាល់ទេសចរណ៍ និងបរិបទមូលដ្ឋានរបស់ខេត្ត។",
    name + " is best understood in the wider historical landscape of " + province + ". Its value is not only the structure itself but also the context of the surrounding heritage.",
    name + " reflects part of the living cultural landscape of " + province + ", where local communities, traditions and place shape the visitor experience.",
    name + " sits within the natural and community landscape of " + province + ", linking the attraction to the wider character of the province.",
    "ទីតាំងនេះមានតម្លៃខាងប្រវត្តិសាស្ត្រ និងបេតិកភណ្ឌ ហើយគួរអានបរិបទរបស់តំបន់មុនទស្សនា។",
    "ទីតាំងនេះឆ្លុះបញ្ចាំងវប្បធម៌ ជីវិតសហគមន៍ ឬបេតិកភណ្ឌរស់នៅរបស់តំបន់។",
    "ប្រវត្តិរបស់ទីតាំងនេះភ្ជាប់ជាមួយទេសភាព និងការរស់នៅរបស់សហគមន៍ក្នុងខេត្ត។",
    "Plan this stop together with nearby places in the same area, and confirm current access and opening arrangements before travelling.",
    "បញ្ចូលទីតាំងនេះក្នុងផែនការដំណើរតាមពេលវេលា និងទីតាំងជិតខាង ហើយបញ្ជាក់ព័ត៌មានបច្ចុប្បន្នមុនចេញដំណើរ។",
  ]);
  return (value?: string | null) => value && !boilerplate.has(value.trim()) ? value : undefined;
}
