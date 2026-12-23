// Only hide the exact stock paragraphs from the original catalogue import.
// Edited content takes precedence. Keep the database records intact.
const provinceBoilerplate = new Set([
  "Choose accommodation around your route and confirm current details before booking.",
  "Try local food and confirm current details before ordering.",
  "ជ្រើសរើសកន្លែងស្នាក់នៅតាមផែនការធ្វើដំណើរ និងបញ្ជាក់ព័ត៌មានមុនកក់.",
  "សាកម្ហូបក្នុងតំបន់ និងបញ្ជាក់ព័ត៌មានមុនកុម្ម៉ង់.",
]);

export function provinceTip(text: string) {
  return provinceBoilerplate.has(text.trim()) ? "" : text.trim();
}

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
    "Confirm current room availability, location, facilities and booking conditions before committing.",
    "បញ្ជាក់ទីតាំង បន្ទប់ និងលក្ខខណ្ឌបច្ចុប្បន្នមុនកក់។",
    "Check current opening arrangements and menu options, and ask clearly about prices before ordering.",
    "ពិនិត្យម៉ោងបើក និងមុខម្ហូបបច្ចុប្បន្ន ហើយសួរតម្លៃមុនកុម្ម៉ង់។",
    "Verify current details directly with the operator before travelling.",
    "បញ្ជាក់ព័ត៌មានបច្ចុប្បន្នពីអ្នកផ្តល់សេវាដោយផ្ទាល់មុនទៅ។",
    "Respect local communities and ask before photographing people or entering community spaces.",
    "គោរពសហគមន៍ និងសួរអនុញ្ញាតមុនថតរូបមនុស្ស ឬចូលតំបន់ជាក់លាក់។",
    "Dress respectfully, follow heritage-site rules, and do not climb or touch protected structures.",
    "ស្លៀកពាក់សមរម្យ គោរពទីសក្ការៈ និងកុំប៉ះ ឬឡើងលើសំណង់ការពារ។",
    "Respect the environment, stay on permitted routes, and follow current local safety guidance.",
    "គោរពបរិស្ថាន មិនចោលសំរាម និងអនុវត្តតាមផ្លូវឬសេចក្តីណែនាំសុវត្ថិភាព។",
  ]);
  return (value?: string | null) => value?.trim() && !boilerplate.has(value.trim()) ? value : undefined;
}
