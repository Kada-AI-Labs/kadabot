// Ported from Rakazo e64d73292179c16b29e4282b4ce6255e6e05d8be (Apache-2.0). See third_party/Rakazo/CHAT-UI-SOURCES.json.
declare module "linkify-it" {
  interface LinkifyItInstance {
    set(options: { fuzzyLink?: boolean; fuzzyEmail?: boolean; fuzzyIP?: boolean }): this;
    add(schema: string, definition: null): this;
    match(
      text: string,
    ): Array<{ index: number; lastIndex: number; raw: string; url: string }> | null;
  }

  interface LinkifyItConstructor {
    new (): LinkifyItInstance;
  }

  const LinkifyIt: LinkifyItConstructor;
  export default LinkifyIt;
}
